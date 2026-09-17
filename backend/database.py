import os
import json
import duckdb
from datetime import datetime
from typing import Dict, Any, List, Optional

DB_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
DB_PATH = os.path.join(DB_DIR, "cyber_dna.duckdb")

class ForensicDatabase:
    def __init__(self, db_path: str = DB_PATH):
        self.db_path = db_path
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        self._init_db()

    def get_connection(self):
        # Open connection in read-write mode
        return duckdb.connect(self.db_path)

    def _init_db(self):
        con = self.get_connection()
        try:
            # 1. Evidence Custody Manifest
            con.execute("""
                CREATE TABLE IF NOT EXISTS evidence_manifest (
                    manifest_id VARCHAR PRIMARY KEY,
                    file_name VARCHAR NOT NULL,
                    file_type VARCHAR NOT NULL,
                    sha256_hash VARCHAR NOT NULL,
                    record_count INTEGER NOT NULL,
                    file_size_bytes BIGINT NOT NULL,
                    ingested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    investigator_notes VARCHAR
                );
            """)

            # 2. Bank Transactions Table
            con.execute("""
                CREATE TABLE IF NOT EXISTS bank_transactions (
                    transaction_id VARCHAR PRIMARY KEY,
                    manifest_id VARCHAR,
                    timestamp TIMESTAMP NOT NULL,
                    source_account VARCHAR NOT NULL,
                    target_account VARCHAR NOT NULL,
                    amount DOUBLE NOT NULL,
                    currency VARCHAR DEFAULT 'INR',
                    channel VARCHAR,
                    ip_address VARCHAR,
                    old_balance_orig DOUBLE,
                    new_balance_orig DOUBLE,
                    old_balance_dest DOUBLE,
                    new_balance_dest DOUBLE,
                    amount_balance_ratio DOUBLE,
                    is_zero_drain BOOLEAN DEFAULT FALSE,
                    balance_error_orig DOUBLE,
                    risk_flag VARCHAR
                );
            """)

            # 3. Telecom Call Detail Records
            con.execute("""
                CREATE TABLE IF NOT EXISTS telecom_cdrs (
                    call_id VARCHAR PRIMARY KEY,
                    manifest_id VARCHAR,
                    timestamp TIMESTAMP NOT NULL,
                    caller_msisdn VARCHAR NOT NULL,
                    recipient_msisdn VARCHAR NOT NULL,
                    cell_tower_id VARCHAR,
                    imei VARCHAR,
                    call_duration_sec INTEGER DEFAULT 0,
                    azimuth INTEGER,
                    is_reciprocal BOOLEAN DEFAULT FALSE,
                    co_located_event_id VARCHAR
                );
            """)

            # 4. Graph Nodes Table
            con.execute("""
                CREATE TABLE IF NOT EXISTS graph_nodes (
                    node_id VARCHAR PRIMARY KEY,
                    node_type VARCHAR NOT NULL,
                    label VARCHAR NOT NULL,
                    bank_or_carrier VARCHAR,
                    account_or_msisdn VARCHAR,
                    holder_name VARCHAR,
                    case_status VARCHAR DEFAULT 'investigating',
                    is_frozen BOOLEAN DEFAULT FALSE,
                    risk_level VARCHAR DEFAULT 'medium',
                    risk_score DOUBLE DEFAULT 0.0,
                    amount DOUBLE DEFAULT 0.0,
                    betweenness_centrality DOUBLE DEFAULT 0.0,
                    pagerank_score DOUBLE DEFAULT 0.0,
                    in_degree INTEGER DEFAULT 0,
                    out_degree INTEGER DEFAULT 0,
                    flow_conservation_ratio DOUBLE DEFAULT 0.0,
                    is_in_cycle BOOLEAN DEFAULT FALSE,
                    position_x DOUBLE DEFAULT 0.0,
                    position_y DOUBLE DEFAULT 0.0,
                    position_z DOUBLE DEFAULT 0.0,
                    details_json VARCHAR,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 5. Graph Edges Table
            con.execute("""
                CREATE TABLE IF NOT EXISTS graph_edges (
                    edge_id VARCHAR PRIMARY KEY,
                    source VARCHAR NOT NULL,
                    target VARCHAR NOT NULL,
                    edge_type VARCHAR NOT NULL,
                    amount DOUBLE DEFAULT 0.0,
                    timestamp TIMESTAMP,
                    channel_or_carrier VARCHAR,
                    metadata_json VARCHAR
                );
            """)

            # 6. Suspect Mule Rings Table
            con.execute("""
                CREATE TABLE IF NOT EXISTS suspect_mule_rings (
                    ring_id VARCHAR PRIMARY KEY,
                    cycle_length INTEGER NOT NULL,
                    node_ids VARCHAR NOT NULL,
                    total_circulated_amount DOUBLE DEFAULT 0.0,
                    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 7. Enforcement Freezes Table
            con.execute("""
                CREATE TABLE IF NOT EXISTS enforcement_freezes (
                    freeze_id VARCHAR PRIMARY KEY,
                    node_id VARCHAR NOT NULL,
                    section_law VARCHAR DEFAULT 'Section 102 CrPC',
                    authorized_officer VARCHAR,
                    reason VARCHAR,
                    sha256_dossier_hash VARCHAR,
                    frozen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 8. Forensic Alerts Stream
            con.execute("""
                CREATE TABLE IF NOT EXISTS forensic_alerts (
                    alert_id VARCHAR PRIMARY KEY,
                    node_id VARCHAR,
                    timestamp VARCHAR,
                    message VARCHAR NOT NULL,
                    severity VARCHAR NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # Check if graph_nodes is empty; if so, seed baseline data
            count = con.execute("SELECT COUNT(*) FROM graph_nodes").fetchone()[0]
            if count == 0:
                self._seed_baseline_data(con)

        finally:
            con.close()

    def _seed_baseline_data(self, con):
        nodes = [
            ("v1", "victim", "Victim A", "HDFC Bank Ltd", "XX5412", "Sanjay Rao", "investigating", False, "low", 15.0, 420000.0,
             -4.5, 2.5, 0.5, json.dumps({
                 "id": "V-1042", "complaint": "Fake Stock Trading Scam", "loss": "₹4.2 Lakh",
                 "contact": "+91-9876543210", "fir": "FIR-2024-ND-089", "ip": "103.21.144.92",
                 "bank": "HDFC Bank Ltd", "account": "XX5412"
             })),
            ("v2", "victim", "Victim B", "ICICI Bank Ltd", "XX9901", "Meera Sen", "new", False, "low", 12.0, 110000.0,
             -4.5, -2.5, 1.0, json.dumps({
                 "id": "V-1088", "complaint": "Telegram Part-Time Task Fraud", "loss": "₹1.1 Lakh",
                 "contact": "+91-9988776655", "fir": "FIR-2024-BLR-441", "ip": "49.37.202.11",
                 "bank": "ICICI Bank Ltd", "account": "XX9901"
             })),
            ("v3", "victim", "Victim C", "State Bank of India", "XX3319", "Arun Varma", "escalated", False, "low", 20.0, 980000.0,
             -4.5, 0.0, -2.0, json.dumps({
                 "id": "V-1102", "complaint": "Customs Parcel Impersonation Scam", "loss": "₹9.8 Lakh",
                 "contact": "+91-9711012345", "fir": "FIR-2024-MUM-120", "ip": "182.73.91.4",
                 "bank": "State Bank of India", "account": "XX3319"
             })),
            ("u1", "intermediary", "UPI: xyz@bank", "Kotak Mahindra (VPA)", "xyz@bank", "Alok Trading (Shell)", "escalated", False, "high", 78.0, 530000.0,
             -0.5, 1.2, 0.0, json.dumps({
                 "id": "UPI-XYZ", "volume": "14 Txns/hr", "linked": "3 Complaints",
                 "flag": "High Velocity Layering", "bank": "Kotak Mahindra (VPA)",
                 "device": "Samsung SM-A536E (IMEI match)", "geo": "Nuh, Haryana",
                 "kyc": "Forged Aadhaar (Flagged UIDAI)"
             })),
            ("u2", "intermediary", "Wallet: 999...", "Paytm Payments Bank", "W-882199", "Rohit Mondal", "investigating", False, "medium", 54.0, 160000.0,
             -0.5, -2.0, -1.0, json.dumps({
                 "id": "W-8821", "volume": "5 Txns/hr", "linked": "1 Complaint",
                 "flag": "New Prepaid Instrument Wallet", "bank": "Paytm Payments Bank",
                 "device": "Redmi Note 11", "geo": "Bhiwandi, Maharashtra", "kyc": "SIM Roaming Alert"
             })),
            ("u3", "intermediary", "Virtual A/C: VA-401", "Yes Bank Co-Branded", "VA-40129", "Shell Tech Pvt Ltd", "escalated", False, "critical", 88.0, 1500000.0,
             -0.5, -0.2, 2.2, json.dumps({
                 "id": "VA-4012", "volume": "22 Txns/hr", "linked": "4 Complaints",
                 "flag": "Automated Cash Pooling Node", "bank": "Yes Bank Co-Branded",
                 "device": "Server (Cloud AWS ap-south-1)", "geo": "Bengaluru East",
                 "kyc": "Shell Tech Private Ltd"
             })),
            ("m1", "mule", "Mule A/C 1", "Global Trust Bank", "AC-883920", "Ramesh Kumar (Nominal)", "investigating", False, "high", 82.0, 320000.0,
             4.2, 2.5, 1.0, json.dumps({
                 "id": "AC-883920", "bank": "Global Trust Bank", "branch": "Delhi East / Laxmi Nagar",
                 "flag": "Immediate ATM Cash-Out", "holder": "Ramesh Kumar (Nominal)",
                 "opened": "12 Days Ago", "status": "Active Debit",
                 "atmTrail": "3 Withdrawals (₹1.5L, ₹1.5L, ₹20K)"
             })),
            ("m2", "mule", "Mule A/C 2", "Metro Union Bank", "AC-992111", "Sunil Enterprises", "frozen", True, "critical", 94.0, 840000.0,
             4.2, -1.0, -0.5, json.dumps({
                 "id": "AC-992111", "bank": "Metro Union Bank", "branch": "Jaipur Central / MI Road",
                 "flag": "Overseas IP Access (Frankfurt VPN)", "holder": "Sunil Enterprises (Proprietorship)",
                 "opened": "28 Days Ago", "status": "Debit Frozen",
                 "atmTrail": "Wire to Binance P2P Merchant"
             })),
            ("m3", "mule", "Crypto Nexus CE", "Federal Bank Ltd", "CE-44210", "Apex Trading Corp", "escalated", False, "critical", 91.0, 490000.0,
             4.2, -3.0, 2.0, json.dumps({
                 "id": "CE-4421", "bank": "Federal Bank Ltd", "branch": "Kochi Marine Drive",
                 "flag": "Crypto P2P Arbitrage Off-Ramp", "holder": "Apex Trading Corp",
                 "opened": "60 Days Ago", "status": "Under Surveillance",
                 "atmTrail": "USDT Conversion Txns"
             }))
        ]

        for n in nodes:
            con.execute("""
                INSERT INTO graph_nodes (
                    node_id, node_type, label, bank_or_carrier, account_or_msisdn, holder_name,
                    case_status, is_frozen, risk_level, risk_score, amount,
                    position_x, position_y, position_z, details_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, n)

        # Baseline Edges
        edges = [
            ("e1", "v1", "u1", "financial_transfer", 420000.0, "2026-09-14 09:12:00", "IMPS", json.dumps({"channel": "IMPS"})),
            ("e2", "v2", "u1", "financial_transfer", 60000.0, "2026-09-14 09:14:00", "UPI", json.dumps({"channel": "UPI"})),
            ("e3", "v2", "u2", "financial_transfer", 50000.0, "2026-09-14 09:15:00", "UPI", json.dumps({"channel": "UPI"})),
            ("e4", "v3", "u3", "financial_transfer", 980000.0, "2026-09-14 09:16:00", "RTGS", json.dumps({"channel": "RTGS"})),
            ("e5", "u1", "m1", "financial_transfer", 320000.0, "2026-09-14 09:20:00", "NEFT", json.dumps({"channel": "NEFT"})),
            ("e6", "u1", "m2", "financial_transfer", 210000.0, "2026-09-14 09:22:00", "RTGS", json.dumps({"channel": "RTGS"})),
            ("e7", "u2", "m2", "financial_transfer", 110000.0, "2026-09-14 09:25:00", "IMPS", json.dumps({"channel": "IMPS"})),
            ("e8", "u3", "m2", "financial_transfer", 520000.0, "2026-09-14 09:28:00", "NEFT", json.dumps({"channel": "NEFT"})),
            ("e9", "u3", "m3", "financial_transfer", 490000.0, "2026-09-14 09:30:00", "RTGS", json.dumps({"channel": "RTGS"})),
            # Cycle / Layering ring edge
            ("e10", "m1", "u1", "financial_transfer", 50000.0, "2026-09-14 09:35:00", "IMPS", json.dumps({"channel": "IMPS", "flag": "Cycle Return"}))
        ]

        for e in edges:
            con.execute("""
                INSERT INTO graph_edges (
                    edge_id, source, target, edge_type, amount, timestamp, channel_or_carrier, metadata_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, e)

        # Baseline Alerts
        alerts = [
            ("a1", "m2", "Now", "CRITICAL: AC-992111 overseas IP login — Frankfurt, DE", "critical"),
            ("a2", "u1", "2m ago", "HIGH VELOCITY: UPI-XYZ exceeded 14 txns/hr threshold", "high"),
            ("a3", "m2", "5m ago", "FREEZE ALERT: Inter-bank order dispatched for AC-992111", "critical"),
            ("a4", "m3", "10m ago", "NEW: Shell entity AC-771009 linked to crypto exchange CE-4421", "high"),
            ("a5", "u3", "18m ago", "PATTERN: Smurfing detected — 3 ATM withdrawals under ₹50K", "high"),
            ("a6", "v3", "25m ago", "MATCH: SIM +91-88123XXXXX linked to 3 prior complaints", "medium"),
            ("a7", "u3", "31m ago", "GRAPH UPDATE: Crypto off-ramp node CE-4421 clustered", "medium"),
        ]

        for a in alerts:
            con.execute("""
                INSERT INTO forensic_alerts (alert_id, node_id, timestamp, message, severity)
                VALUES (?, ?, ?, ?, ?)
            """, a)

    def reset_database(self):
        con = self.get_connection()
        try:
            tables = [
                "evidence_manifest", "bank_transactions", "telecom_cdrs",
                "graph_nodes", "graph_edges", "suspect_mule_rings",
                "enforcement_freezes", "forensic_alerts"
            ]
            for t in tables:
                con.execute(f"DROP TABLE IF EXISTS {t}")
        finally:
            con.close()
        self._init_db()

# Singleton instance
db = ForensicDatabase()
