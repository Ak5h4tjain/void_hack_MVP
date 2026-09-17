import io
import json
import hashlib
from datetime import datetime
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import db
from parser import EvidenceParser, compute_sha256
from graph_engine import graph_engine

app = FastAPI(
    title="CYBER-DNA Unified Forensic Intelligence API",
    description="Offline-First Cyber Fraud Analysis, Embedded DuckDB Correlator & Section 65B Legal Dossier Generator",
    version="2.0.0"
)

# Enable CORS for frontend client
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pre-compute graph metrics on startup
@app.on_event("startup")
def startup_event():
    graph_engine.compute_centrality_and_risk()

class BriefRequest(BaseModel):
    node_id: str
    node_label: str
    details: Dict[str, Any]
    risk: str
    case_status: Optional[str] = "investigating"
    centrality_score: Optional[int] = 0
    transactions: Optional[List[Dict[str, Any]]] = []
    notes: Optional[str] = ""

@app.get("/api/health")
def health_check():
    con = db.get_connection()
    try:
        node_count = con.execute("SELECT COUNT(*) FROM graph_nodes").fetchone()[0]
        edge_count = con.execute("SELECT COUNT(*) FROM graph_edges").fetchone()[0]
        manifest_count = con.execute("SELECT COUNT(*) FROM evidence_manifest").fetchone()[0]
        return {
            "status": "online",
            "mode": "offline_first",
            "database": "Embedded DuckDB",
            "graph_engine": "NetworkX MultiDiGraph",
            "node_count": node_count,
            "edge_count": edge_count,
            "manifest_count": manifest_count,
            "timestamp": datetime.utcnow().isoformat()
        }
    finally:
        con.close()

@app.get("/api/graph")
def get_graph():
    con = db.get_connection()
    try:
        # Fetch nodes
        nodes_raw = con.execute("""
            SELECT node_id, node_type, label, bank_or_carrier, account_or_msisdn,
                   holder_name, case_status, is_frozen, risk_level, risk_score, amount,
                   betweenness_centrality, pagerank_score, in_degree, out_degree,
                   flow_conservation_ratio, is_in_cycle,
                   position_x, position_y, position_z, details_json
            FROM graph_nodes
        """).fetchall()

        nodes = []
        for r in nodes_raw:
            nid, ntype, label, bank, acct, holder, cstatus, frozen, rlevel, rscore, amt, bw, pr, indeg, outdeg, flow, in_cycle, px, py, pz, det_json = r
            details = {}
            if det_json:
                try:
                    details = json.loads(det_json)
                except:
                    pass

            # Map to node payload expected by frontend
            nodes.append({
                "id": nid,
                "type": ntype,
                "label": label,
                "position": [px, py, pz],
                "color": "#ef4444" if ntype == "mule" else ("#f59e0b" if ntype == "intermediary" else ("#8b5cf6" if ntype == "telecom" else "#3b82f6")),
                "details": details,
                "risk": rlevel,
                "caseStatus": "frozen" if frozen else cstatus,
                "amount": amt,
                "betweenness": bw,
                "pagerank": pr,
                "inDegree": indeg,
                "outDegree": outdeg,
                "flowConservation": flow,
                "isInCycle": bool(in_cycle),
                "isFrozen": bool(frozen),
                "riskScore": rscore
            })

        # Fetch edges
        edges_raw = con.execute("""
            SELECT edge_id, source, target, edge_type, amount, timestamp, channel_or_carrier, metadata_json
            FROM graph_edges
        """).fetchall()

        edges = []
        for r in edges_raw:
            eid, src, tgt, etype, amt, ts, channel, mjson = r
            meta = {}
            if mjson:
                try:
                    meta = json.loads(mjson)
                except:
                    pass

            edges.append({
                "id": eid,
                "source": src,
                "target": tgt,
                "edgeType": etype,
                "amount": amt,
                "timestamp": str(ts),
                "channel": channel,
                "metadata": meta
            })

        # Fetch detected mule rings
        rings_raw = con.execute("""
            SELECT ring_id, cycle_length, node_ids, total_circulated_amount, detected_at
            FROM suspect_mule_rings
        """).fetchall()

        mule_rings = []
        for r in rings_raw:
            rid, clen, nids_json, total_flow, det_at = r
            try:
                node_ids = json.loads(nids_json)
            except:
                node_ids = []
            mule_rings.append({
                "ringId": rid,
                "cycleLength": clen,
                "nodeIds": node_ids,
                "totalFlow": total_flow,
                "detectedAt": str(det_at)
            })

        return {
            "nodes": nodes,
            "edges": edges,
            "muleRings": mule_rings,
            "timestamp": datetime.utcnow().isoformat()
        }
    finally:
        con.close()

@app.get("/api/graph/money-trail")
def get_money_trail(
    victim_id: Optional[str] = Query(None, description="Optional source victim node ID"),
    mule_id: Optional[str] = Query(None, description="Optional target mule node ID")
):
    trail = graph_engine.trace_money_trail(victim_id, mule_id)
    return trail

@app.get("/api/analytics/mule-rings")
def get_mule_rings():
    rings = graph_engine.detect_cyclical_mule_rings()
    return {
        "count": len(rings),
        "rings": rings
    }

@app.get("/api/analytics/heuristics")
def get_heuristics_summary():
    con = db.get_connection()
    try:
        # Layering conduits (high flow conservation)
        conduits = con.execute("""
            SELECT node_id, label, flow_conservation_ratio, betweenness_centrality, risk_score
            FROM graph_nodes
            WHERE flow_conservation_ratio > 0.7 AND node_type = 'intermediary'
            ORDER BY flow_conservation_ratio DESC
            LIMIT 5
        """).fetchall()

        # Zero balance drain counts
        zero_drains = con.execute("""
            SELECT COUNT(*)
            FROM bank_transactions
            WHERE is_zero_drain = TRUE
        """).fetchone()[0]

        # Reciprocal calls count
        reciprocal_calls = con.execute("""
            SELECT COUNT(*)
            FROM telecom_cdrs
            WHERE is_reciprocal = TRUE
        """).fetchone()[0]

        return {
            "layering_conduits": [
                {"id": c[0], "label": c[1], "flow_ratio": c[2], "betweenness": c[3], "risk": c[4]}
                for c in conduits
            ],
            "zero_balance_drain_events": zero_drains,
            "reciprocal_telecom_calls": reciprocal_calls,
            "mule_rings_detected": len(graph_engine.detect_cyclical_mule_rings())
        }
    finally:
        con.close()

@app.post("/api/ingest/ledger")
async def ingest_banking_ledger(
    file: Optional[UploadFile] = File(None),
    record_count: Optional[int] = Form(None),
    notes: Optional[str] = Form("")
):
    if file:
        content = await file.read()
        filename = file.filename or "uploaded_ledger.csv"
        result = EvidenceParser.parse_and_ingest_ledger(filename, content, notes or "Uploaded via Investigator Dashboard")
    else:
        # Fallback simulation or default sample
        sample_path = "c:\\Users\\Lenovo\\Desktop\\project02\\frontend\\public\\sample_bank_ledger.csv"
        try:
            with open(sample_path, "rb") as f:
                content = f.read()
            result = EvidenceParser.parse_and_ingest_ledger("sample_bank_ledger.csv", content, "Sample Ledger Re-ingestion")
        except Exception as e:
            return {"success": False, "error": f"Failed to read sample ledger: {str(e)}"}

    if result.get("success"):
        # Re-compute network centrality and risk scores
        graph_engine.compute_centrality_and_risk()

    return result

@app.post("/api/ingest/cdr")
async def ingest_telecom_cdr(
    file: Optional[UploadFile] = File(None),
    record_count: Optional[int] = Form(None),
    notes: Optional[str] = Form("")
):
    if file:
        content = await file.read()
        filename = file.filename or "uploaded_cdr.csv"
        result = EvidenceParser.parse_and_ingest_cdr(filename, content, notes or "Uploaded via Telecom Correlator")
    else:
        sample_path = "c:\\Users\\Lenovo\\Desktop\\project02\\frontend\\public\\sample_cdr_log.csv"
        try:
            with open(sample_path, "rb") as f:
                content = f.read()
            result = EvidenceParser.parse_and_ingest_cdr("sample_cdr_log.csv", content, "Sample CDR Re-ingestion")
        except Exception as e:
            return {"success": False, "error": f"Failed to read sample CDR: {str(e)}"}

    if result.get("success"):
        graph_engine.compute_centrality_and_risk()

    return result

@app.get("/api/alerts")
def get_alerts():
    con = db.get_connection()
    try:
        rows = con.execute("""
            SELECT alert_id, node_id, timestamp, message, severity
            FROM forensic_alerts
            ORDER BY created_at DESC
        """).fetchall()

        alerts = [
            {"id": r[0], "nodeId": r[1], "timestamp": r[2], "message": r[3], "severity": r[4]}
            for r in rows
        ]
        return {
            "alerts": alerts,
            "count": len(alerts)
        }
    finally:
        con.close()

@app.patch("/api/nodes/{node_id}/freeze")
def freeze_node(node_id: str):
    con = db.get_connection()
    try:
        # Check node
        node = con.execute("SELECT node_id, label FROM graph_nodes WHERE node_id = ?", (node_id,)).fetchone()
        if not node:
            raise HTTPException(status_code=404, detail=f"Node {node_id} not found")

        # Update node status in DuckDB
        con.execute("""
            UPDATE graph_nodes
            SET is_frozen = TRUE, case_status = 'frozen', risk_level = 'critical'
            WHERE node_id = ?
        """, (node_id,))

        # Record enforcement action
        freeze_id = f"FRZ-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
        dossier_cert = hashlib.sha256(f"FREEZE:{node_id}:{datetime.utcnow().isoformat()}".encode()).hexdigest()

        con.execute("""
            INSERT INTO enforcement_freezes (
                freeze_id, node_id, section_law, authorized_officer, reason, sha256_dossier_hash
            ) VALUES (?, ?, 'Section 102 CrPC', 'Cyber Crime Cell In-Charge',
                      'Immediate asset preservation on confirmed layering/mule account', ?)
        """, (freeze_id, node_id, dossier_cert))

        # Insert alert
        alert_id = f"a{datetime.utcnow().strftime('%M%S')}"
        alert_msg = f"ENFORCEMENT DISPATCHED: Debit freeze broadcasted for {node[1]} ({node_id}) under Sec 102 CrPC"
        con.execute("""
            INSERT INTO forensic_alerts (alert_id, node_id, timestamp, message, severity)
            VALUES (?, ?, 'Just now', ?, 'critical')
        """, (alert_id, node_id, alert_msg))

        return {
            "success": True,
            "node_id": node_id,
            "status": "frozen",
            "freeze_id": freeze_id,
            "sha256_dossier_hash": dossier_cert,
            "message": f"Inter-bank debit freeze order dispatched for {node[1]} ({node_id}) under Section 102 CrPC.",
            "timestamp": datetime.utcnow().isoformat()
        }
    finally:
        con.close()

@app.post("/api/reports/seizure-brief")
def generate_seizure_brief(req: BriefRequest):
    timestamp = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    # Cryptographic certificate payload (Section 65B compliance)
    cert_payload = f"{req.node_id}:{req.node_label}:{timestamp}:{json.dumps(req.details, sort_keys=True)}"
    sha256_hash = hashlib.sha256(cert_payload.encode()).hexdigest()

    markdown_report = f"""# CYBER INVESTIGATION EMERGENCY SEIZURE BRIEF
═══════════════════════════════════════════════════════════════════════════════
Generated: {timestamp}
Legal Compliance: Section 65B Indian Evidence Act / Section 91 & 102 CrPC
Evidence Certificate (SHA-256): {sha256_hash}
Database Engine: Embedded DuckDB (Zero-Cloud Forensic Manifest)
═══════════════════════════════════════════════════════════════════════════════

[1. TARGET ENTITY PROFILE]
• Entity Name       : {req.node_label}
• Internal Reference: {req.details.get('id', req.node_id)}
• Risk Assessment   : {req.risk.upper()}
• Current Status    : {req.case_status.upper()}
• Centrality Score  : {req.centrality_score}/100

[2. FORENSIC METADATA & IDENTIFIERS]
"""
    for k, v in req.details.items():
        markdown_report += f"• {k.ljust(18)}: {v}\n"

    markdown_report += f"""
[3. ASSOCIATED TRANSACTION TRAIL]
"""
    if req.transactions:
        for tx in req.transactions:
            markdown_report += f"  - [{tx.get('timestamp', 'N/A')}] {tx.get('description', '')} — ₹{tx.get('amount', 0):,} ({tx.get('status', '').upper()})\n"
    else:
        markdown_report += "  - Transactions mapped to active multi-victim fund disbursement trail.\n"

    markdown_report += f"""
[4. INVESTIGATOR NOTES]
{req.notes if req.notes else "Suspicious layering nexus identified. Immediate asset preservation advised."}

[5. MANDATED LAW ENFORCEMENT ACTIONS]
1. Immediate debit freeze under Section 102 Code of Criminal Procedure.
2. Production of account opening forms, KYC documents, and CCTV footages under Section 91 CrPC.
3. Preservation of server logs, IP addresses, and MAC identifiers under Section 67C IT Act.

Authorized Investigating Officer: Cyber Crime Police Station
Digital Signature Hash: {sha256_hash[:24]}...{sha256_hash[-8:]}
"""
    return {
        "success": True,
        "sha256": sha256_hash,
        "markdown_report": markdown_report.strip()
    }

@app.post("/api/graph/reset")
def reset_graph():
    db.reset_database()
    graph_engine.compute_centrality_and_risk()
    return {
        "success": True,
        "message": "Forensic database reset to clean baseline state."
    }
