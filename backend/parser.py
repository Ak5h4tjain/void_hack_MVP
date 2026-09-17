import io
import json
import uuid
import hashlib
from datetime import datetime
from typing import Dict, Any, List, Tuple, Optional
import pandas as pd
from database import db

def compute_sha256(content: bytes) -> str:
    """Deterministic SHA-256 evidence hash for Section 65B compliance."""
    return hashlib.sha256(content).hexdigest()

def normalize_col_name(col: str) -> str:
    return col.strip().lower().replace(" ", "_").replace("-", "_")

class EvidenceParser:
    """
    Offline forensic log ingestion parser.
    Integrates heuristics adapted from:
      - cellyzer: telecom reciprocal contacts, co-location, and IMEI multi-SIM swapping
      - predictive financial fraud models: amount-to-balance ratio, zero balance drain, velocity
    """

    @staticmethod
    def parse_and_ingest_ledger(file_name: str, file_bytes: bytes, investigator_notes: str = "") -> Dict[str, Any]:
        sha256_hash = compute_sha256(file_bytes)
        manifest_id = f"MAN-LEDGER-{uuid.uuid4().hex[:8].upper()}"

        # Load CSV or Excel into DataFrame
        try:
            if file_name.endswith((".xlsx", ".xls")):
                df = pd.read_excel(io.BytesIO(file_bytes))
            else:
                df = pd.read_csv(io.BytesIO(file_bytes))
        except Exception as e:
            return {"success": False, "error": f"Failed to read file: {str(e)}"}

        df.columns = [normalize_col_name(c) for c in df.columns]

        # Fuzzy column resolver
        col_map = {
            "txn_id": ["transaction_id", "txn_id", "reference_no", "ref_no", "id"],
            "source": ["source_account", "sender", "from_account", "orig_account", "debited_account"],
            "target": ["target_upi_or_account", "target_account", "beneficiary", "to_account", "dest_account", "vpa"],
            "amount": ["amount", "txn_amount", "debit_amount", "value"],
            "timestamp": ["timestamp", "date", "datetime", "txn_date", "time"],
            "channel": ["channel", "mode", "payment_method", "type"],
            "ip": ["ip_address", "ip", "client_ip"],
            "old_bal_orig": ["old_balance_orig", "oldbalanceorg", "old_balance", "opening_balance"],
            "new_bal_orig": ["new_balance_orig", "newbalanceorig", "new_balance", "closing_balance"],
            "old_bal_dest": ["old_balance_dest", "oldbalancedest"],
            "new_bal_dest": ["new_balance_dest", "newbalancedest"],
            "risk_flag": ["risk_flag", "flag", "remarks", "alert_type"]
        }

        resolved = {}
        for canonical, candidates in col_map.items():
            for cand in candidates:
                if cand in df.columns:
                    resolved[canonical] = cand
                    break

        if "source" not in resolved or "target" not in resolved or "amount" not in resolved:
            return {
                "success": False,
                "error": f"Required columns (source, target, amount) missing. Found: {list(df.columns)}"
            }

        con = db.get_connection()
        try:
            # 1. Register in evidence_manifest
            con.execute("""
                INSERT INTO evidence_manifest (
                    manifest_id, file_name, file_type, sha256_hash, record_count, file_size_bytes, investigator_notes
                ) VALUES (?, ?, 'banking_ledger', ?, ?, ?, ?)
            """, (manifest_id, file_name, sha256_hash, len(df), len(file_bytes), investigator_notes))

            new_nodes_count = 0
            new_edges_count = 0

            # 2. Process records
            for _, row in df.iterrows():
                txn_id = str(row.get(resolved.get("txn_id"), f"TXN-{uuid.uuid4().hex[:8].upper()}"))
                src = str(row[resolved["source"]]).strip()
                tgt = str(row[resolved["target"]]).strip()
                
                try:
                    amt = float(str(row[resolved["amount"]]).replace(",", "").replace("₹", "").strip())
                except:
                    amt = 0.0

                raw_ts = row.get(resolved.get("timestamp"), datetime.utcnow().isoformat())
                try:
                    ts = pd.to_datetime(raw_ts).strftime("%Y-%m-%d %H:%M:%S")
                except:
                    ts = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

                channel = str(row.get(resolved.get("channel"), "IMPS")).upper()
                ip = str(row.get(resolved.get("ip"), "Unknown"))
                risk_flag = str(row.get(resolved.get("risk_flag"), "Standard Transfer"))

                # Balance feature heuristics (Predictive Model)
                old_bal_orig = float(row.get(resolved.get("old_bal_orig"), 0.0) or 0.0)
                new_bal_orig = float(row.get(resolved.get("new_bal_orig"), 0.0) or 0.0)
                old_bal_dest = float(row.get(resolved.get("old_bal_dest"), 0.0) or 0.0)
                new_bal_dest = float(row.get(resolved.get("new_bal_dest"), 0.0) or 0.0)

                amt_bal_ratio = amt / (old_bal_orig + 1.0) if old_bal_orig > 0 else 1.0
                is_zero_drain = bool(new_bal_orig == 0.0 and amt > 0.0)
                bal_err = abs((old_bal_orig - amt) - new_bal_orig) if old_bal_orig > 0 else 0.0

                # Insert transaction
                con.execute("""
                    INSERT OR REPLACE INTO bank_transactions (
                        transaction_id, manifest_id, timestamp, source_account, target_account,
                        amount, currency, channel, ip_address, old_balance_orig, new_balance_orig,
                        old_balance_dest, new_balance_dest, amount_balance_ratio, is_zero_drain,
                        balance_error_orig, risk_flag
                    ) VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    txn_id, manifest_id, ts, src, tgt, amt, channel, ip,
                    old_bal_orig, new_bal_orig, old_bal_dest, new_bal_dest,
                    amt_bal_ratio, is_zero_drain, bal_err, risk_flag
                ))

                # Ensure source node exists
                src_node = con.execute("SELECT node_id FROM graph_nodes WHERE node_id = ?", (src,)).fetchone()
                if not src_node:
                    src_type = "victim" if "victim" in src.lower() else "intermediary"
                    con.execute("""
                        INSERT INTO graph_nodes (
                            node_id, node_type, label, bank_or_carrier, account_or_msisdn,
                            holder_name, case_status, is_frozen, risk_level, risk_score, amount,
                            position_x, position_y, position_z, details_json
                        ) VALUES (?, ?, ?, ?, ?, ?, 'investigating', FALSE, 'low', 25.0, ?, -3.0, 1.0, 0.0, ?)
                    """, (
                        src, src_type, src, "Core Banking", src, src, amt,
                        json.dumps({"id": src, "account": src, "ip": ip, "channel": channel})
                    ))
                    new_nodes_count += 1

                # Ensure target node exists
                tgt_node = con.execute("SELECT node_id FROM graph_nodes WHERE node_id = ?", (tgt,)).fetchone()
                if not tgt_node:
                    tgt_type = "mule" if ("mule" in tgt.lower() or "ce-" in tgt.lower()) else "intermediary"
                    con.execute("""
                        INSERT INTO graph_nodes (
                            node_id, node_type, label, bank_or_carrier, account_or_msisdn,
                            holder_name, case_status, is_frozen, risk_level, risk_score, amount,
                            position_x, position_y, position_z, details_json
                        ) VALUES (?, ?, ?, ?, ?, ?, 'investigating', FALSE, 'high', 75.0, ?, 2.5, 0.0, 0.0, ?)
                    """, (
                        tgt, tgt_type, tgt, "Core Banking", tgt, tgt, amt,
                        json.dumps({"id": tgt, "account": tgt, "ip": ip, "channel": channel})
                    ))
                    new_nodes_count += 1

                # Insert Edge
                edge_id = f"e-{txn_id}"
                con.execute("""
                    INSERT OR REPLACE INTO graph_edges (
                        edge_id, source, target, edge_type, amount, timestamp, channel_or_carrier, metadata_json
                    ) VALUES (?, ?, ?, 'financial_transfer', ?, ?, ?, ?)
                """, (
                    edge_id, src, tgt, amt, ts, channel,
                    json.dumps({"ip": ip, "risk_flag": risk_flag, "zero_drain": is_zero_drain})
                ))
                new_edges_count += 1

            return {
                "success": True,
                "manifest_id": manifest_id,
                "sha256": sha256_hash,
                "record_count": len(df),
                "new_nodes": new_nodes_count,
                "new_edges": new_edges_count,
                "message": f"Successfully parsed {len(df)} banking ledger transactions into DuckDB with SHA-256 integrity digest."
            }
        finally:
            con.close()

    @staticmethod
    def parse_and_ingest_cdr(file_name: str, file_bytes: bytes, investigator_notes: str = "") -> Dict[str, Any]:
        sha256_hash = compute_sha256(file_bytes)
        manifest_id = f"MAN-CDR-{uuid.uuid4().hex[:8].upper()}"

        try:
            if file_name.endswith((".xlsx", ".xls")):
                df = pd.read_excel(io.BytesIO(file_bytes))
            else:
                df = pd.read_csv(io.BytesIO(file_bytes))
        except Exception as e:
            return {"success": False, "error": f"Failed to read file: {str(e)}"}

        df.columns = [normalize_col_name(c) for c in df.columns]

        col_map = {
            "call_id": ["call_id", "cdr_id", "id", "record_id"],
            "caller": ["caller_msisdn", "caller", "calling_number", "source_msisdn", "from"],
            "recipient": ["recipient_msisdn", "recipient", "called_number", "target_msisdn", "to"],
            "timestamp": ["timestamp", "call_time", "date_time", "datetime", "date"],
            "cell_tower": ["cell_tower_id", "tower_id", "cgi", "cell_id", "bts_id"],
            "imei": ["imei", "device_imei", "device_id"],
            "duration": ["call_duration_sec", "duration", "duration_sec", "call_duration"],
            "azimuth": ["azimuth", "bearing", "angle"]
        }

        resolved = {}
        for canonical, candidates in col_map.items():
            for cand in candidates:
                if cand in df.columns:
                    resolved[canonical] = cand
                    break

        if "caller" not in resolved or "recipient" not in resolved:
            return {
                "success": False,
                "error": f"Required CDR columns (caller, recipient) missing. Found: {list(df.columns)}"
            }

        con = db.get_connection()
        try:
            con.execute("""
                INSERT INTO evidence_manifest (
                    manifest_id, file_name, file_type, sha256_hash, record_count, file_size_bytes, investigator_notes
                ) VALUES (?, ?, 'telecom_cdr', ?, ?, ?, ?)
            """, (manifest_id, file_name, sha256_hash, len(df), len(file_bytes), investigator_notes))

            # cellyzer heuristics: Reciprocity and Co-location
            caller_col = resolved["caller"]
            recipient_col = resolved["recipient"]
            
            # Reciprocity set: pairs where B also called A
            all_pairs = set(zip(df[caller_col].astype(str), df[recipient_col].astype(str)))
            reciprocal_pairs = { (u, v) for (u, v) in all_pairs if (v, u) in all_pairs }

            # IMEI multi-SIM map
            imei_sims: Dict[str, set] = {}
            if "imei" in resolved:
                for _, r in df.iterrows():
                    im = str(r.get(resolved["imei"], ""))
                    c = str(r.get(caller_col, ""))
                    if im and c:
                        imei_sims.setdefault(im, set()).add(c)

            new_nodes = 0
            new_edges = 0

            for _, row in df.iterrows():
                call_id = str(row.get(resolved.get("call_id"), f"CDR-{uuid.uuid4().hex[:8].upper()}"))
                caller = str(row[caller_col]).strip()
                recipient = str(row[recipient_col]).strip()
                tower = str(row.get(resolved.get("cell_tower"), "CELL-GENERIC"))
                imei = str(row.get(resolved.get("imei"), "UNKNOWN-IMEI"))
                
                try:
                    duration = int(row.get(resolved.get("duration"), 0))
                except:
                    duration = 0

                try:
                    azimuth = int(row.get(resolved.get("azimuth"), 0))
                except:
                    azimuth = 0

                raw_ts = row.get(resolved.get("timestamp"), datetime.utcnow().isoformat())
                try:
                    ts = pd.to_datetime(raw_ts).strftime("%Y-%m-%d %H:%M:%S")
                except:
                    ts = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

                is_reciprocal = (caller, recipient) in reciprocal_pairs
                co_loc_id = f"CO_LOC_{tower}_{ts[:13]}" if tower else None

                con.execute("""
                    INSERT OR REPLACE INTO telecom_cdrs (
                        call_id, manifest_id, timestamp, caller_msisdn, recipient_msisdn,
                        cell_tower_id, imei, call_duration_sec, azimuth, is_reciprocal, co_located_event_id
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    call_id, manifest_id, ts, caller, recipient,
                    tower, imei, duration, azimuth, is_reciprocal, co_loc_id
                ))

                # Insert caller node if not present
                c_node = con.execute("SELECT node_id FROM graph_nodes WHERE node_id = ?", (caller,)).fetchone()
                if not c_node:
                    burner_flag = len(imei_sims.get(imei, [])) > 1
                    con.execute("""
                        INSERT INTO graph_nodes (
                            node_id, node_type, label, bank_or_carrier, account_or_msisdn,
                            holder_name, case_status, is_frozen, risk_level, risk_score, amount,
                            position_x, position_y, position_z, details_json
                        ) VALUES (?, 'telecom', ?, 'Telecom Network', ?, 'Subscriber', 'investigating', FALSE,
                                  ?, ?, 0.0, 0.0, 3.0, 1.0, ?)
                    """, (
                        caller, f"MSISDN: {caller[-5:]}", caller,
                        "high" if burner_flag else "medium",
                        65.0 if burner_flag else 35.0,
                        json.dumps({
                            "id": caller, "tower": tower, "imei": imei,
                            "multi_sim_burner": burner_flag, "duration": f"{duration}s"
                        })
                    ))
                    new_nodes += 1

                # Insert recipient node if not present
                r_node = con.execute("SELECT node_id FROM graph_nodes WHERE node_id = ?", (recipient,)).fetchone()
                if not r_node:
                    con.execute("""
                        INSERT INTO graph_nodes (
                            node_id, node_type, label, bank_or_carrier, account_or_msisdn,
                            holder_name, case_status, is_frozen, risk_level, risk_score, amount,
                            position_x, position_y, position_z, details_json
                        ) VALUES (?, 'telecom', ?, 'Telecom Network', ?, 'Subscriber', 'investigating', FALSE,
                                  'medium', 40.0, 0.0, 1.5, 3.0, -1.0, ?)
                    """, (
                        recipient, f"MSISDN: {recipient[-5:]}", recipient,
                        json.dumps({"id": recipient, "tower": tower})
                    ))
                    new_nodes += 1

                # Edge for telecom call
                con.execute("""
                    INSERT OR REPLACE INTO graph_edges (
                        edge_id, source, target, edge_type, amount, timestamp, channel_or_carrier, metadata_json
                    ) VALUES (?, ?, ?, 'telecom_call', ?, ?, 'Cellular CDR', ?)
                """, (
                    f"cdr-e-{call_id}", caller, recipient, float(duration), ts,
                    json.dumps({"tower": tower, "imei": imei, "reciprocal": is_reciprocal})
                ))
                new_edges += 1

            return {
                "success": True,
                "manifest_id": manifest_id,
                "sha256": sha256_hash,
                "record_count": len(df),
                "reciprocal_calls_detected": len(reciprocal_pairs),
                "new_nodes": new_nodes,
                "new_edges": new_edges,
                "message": f"Successfully parsed {len(df)} CDR records with cellyzer co-location and reciprocity heuristics."
            }
        finally:
            con.close()
