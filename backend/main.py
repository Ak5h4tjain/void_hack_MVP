import hashlib
import json
from datetime import datetime
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="CYBER-DNA Forensic Intelligence API",
    description="Backend API for 3D Financial Fraud Tracer, Mule Detection & 65B Seizure Dossier Generator",
    version="1.0.0"
)

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory forensic state
FROZEN_NODES: Dict[str, bool] = {"m2": True}

NODES_DB = [
    {
        "id": "v1",
        "type": "victim",
        "label": "Victim A",
        "position": [-4.5, 2.5, 0.5],
        "color": "#3b82f6",
        "details": {
            "id": "V-1042",
            "complaint": "Fake Stock Trading Scam",
            "loss": "₹4.2 Lakh",
            "contact": "+91-98765XXXXX",
            "fir": "FIR-2024-ND-089",
            "ip": "103.21.144.92",
            "bank": "HDFC Bank Ltd",
            "account": "XX5412"
        },
        "risk": "low",
        "caseStatus": "investigating",
        "amount": 420000
    },
    {
        "id": "v2",
        "type": "victim",
        "label": "Victim B",
        "position": [-4.5, -2.5, 1],
        "color": "#3b82f6",
        "details": {
            "id": "V-1088",
            "complaint": "Telegram Part-Time Task Fraud",
            "loss": "₹1.1 Lakh",
            "contact": "+91-99887XXXXX",
            "fir": "FIR-2024-BLR-441",
            "ip": "49.37.202.11",
            "bank": "ICICI Bank Ltd",
            "account": "XX9901"
        },
        "risk": "low",
        "caseStatus": "new",
        "amount": 110000
    },
    {
        "id": "v3",
        "type": "victim",
        "label": "Victim C",
        "position": [-4.5, 0, -2],
        "color": "#3b82f6",
        "details": {
            "id": "V-1102",
            "complaint": "Customs Parcel Impersonation Scam",
            "loss": "₹9.8 Lakh",
            "contact": "+91-97110XXXXX",
            "fir": "FIR-2024-MUM-120",
            "ip": "182.73.91.4",
            "bank": "State Bank of India",
            "account": "XX3319"
        },
        "risk": "low",
        "caseStatus": "escalated",
        "amount": 980000
    },
    {
        "id": "u1",
        "type": "intermediary",
        "label": "UPI: xyz@bank",
        "position": [-0.5, 1.2, 0],
        "color": "#f59e0b",
        "details": {
            "id": "UPI-XYZ",
            "volume": "14 Txns/hr",
            "linked": "3 Complaints",
            "flag": "High Velocity Layering",
            "bank": "Kotak Mahindra (VPA)",
            "device": "Samsung SM-A536E (IMEI match)",
            "geo": "Nuh, Haryana",
            "kyc": "Forged Aadhaar (Flagged UIDAI)"
        },
        "risk": "high",
        "caseStatus": "escalated",
        "amount": 530000
    },
    {
        "id": "u2",
        "type": "intermediary",
        "label": "Wallet: 999...",
        "position": [-0.5, -2, -1],
        "color": "#f59e0b",
        "details": {
            "id": "W-8821",
            "volume": "5 Txns/hr",
            "linked": "1 Complaint",
            "flag": "New Prepaid Instrument Wallet",
            "bank": "Paytm Payments Bank",
            "device": "Redmi Note 11",
            "geo": "Bhiwandi, Maharashtra",
            "kyc": "SIM Roaming Alert"
        },
        "risk": "medium",
        "caseStatus": "investigating",
        "amount": 160000
    },
    {
        "id": "u3",
        "type": "intermediary",
        "label": "Virtual A/C: VA-401",
        "position": [-0.5, -0.2, 2.2],
        "color": "#f59e0b",
        "details": {
            "id": "VA-4012",
            "volume": "22 Txns/hr",
            "linked": "4 Complaints",
            "flag": "Automated Cash Pooling Node",
            "bank": "Yes Bank Co-Branded",
            "device": "Server (Cloud AWS ap-south-1)",
            "geo": "Bengaluru East",
            "kyc": "Shell Tech Private Ltd"
        },
        "risk": "critical",
        "caseStatus": "escalated",
        "amount": 1500000
    },
    {
        "id": "m1",
        "type": "mule",
        "label": "Mule A/C 1",
        "position": [4.2, 2.5, 1],
        "color": "#ef4444",
        "details": {
            "id": "AC-883920",
            "bank": "Global Trust Bank",
            "branch": "Delhi East / Laxmi Nagar",
            "flag": "Immediate ATM Cash-Out",
            "holder": "Ramesh Kumar (Nominal)",
            "opened": "12 Days Ago",
            "status": "Active Debit",
            "atmTrail": "3 Withdrawals (₹1.5L, ₹1.5L, ₹20K)"
        },
        "risk": "high",
        "caseStatus": "investigating",
        "amount": 320000
    },
    {
        "id": "m2",
        "type": "mule",
        "label": "Mule A/C 2",
        "position": [4.2, -1, -0.5],
        "color": "#ef4444",
        "details": {
            "id": "AC-992111",
            "bank": "Metro Union Bank",
            "branch": "Jaipur Central / MI Road",
            "flag": "Overseas IP Access (Frankfurt VPN)",
            "holder": "Sunil Enterprises (Proprietorship)",
            "opened": "28 Days Ago",
            "status": "Debit Frozen",
            "atmTrail": "Wire to Binance P2P Merchant"
        },
        "risk": "critical",
        "caseStatus": "frozen",
        "amount": 840000
    },
    {
        "id": "m3",
        "type": "mule",
        "label": "Crypto Nexus CE",
        "position": [4.2, -3, 2],
        "color": "#ef4444",
        "details": {
            "id": "CE-4421",
            "bank": "Federal Bank Ltd",
            "branch": "Kochi Marine Drive",
            "flag": "Crypto P2P Arbitrage Off-Ramp",
            "holder": "Apex Trading Corp",
            "opened": "60 Days Ago",
            "status": "Under Surveillance",
            "atmTrail": "USDT Conversion Txns"
        },
        "risk": "critical",
        "caseStatus": "escalated",
        "amount": 490000
    }
]

EDGES_DB = [
    {"source": "v1", "target": "u1", "amount": 420000, "timestamp": "2024-11-01T09:12:00Z"},
    {"source": "v2", "target": "u1", "amount": 60000, "timestamp": "2024-11-05T14:30:00Z"},
    {"source": "v2", "target": "u2", "amount": 50000, "timestamp": "2024-11-06T11:20:00Z"},
    {"source": "v3", "target": "u3", "amount": 980000, "timestamp": "2024-11-08T16:45:00Z"},
    {"source": "u1", "target": "m1", "amount": 320000, "timestamp": "2024-11-06T10:10:00Z"},
    {"source": "u1", "target": "m2", "amount": 210000, "timestamp": "2024-11-06T11:00:00Z"},
    {"source": "u2", "target": "m2", "amount": 110000, "timestamp": "2024-11-06T12:15:00Z"},
    {"source": "u3", "target": "m2", "amount": 520000, "timestamp": "2024-11-09T08:30:00Z"},
    {"source": "u3", "target": "m3", "amount": 490000, "timestamp": "2024-11-10T15:00:00Z"},
]

ALERTS_DB = [
    {"id": "a1", "nodeId": "m2", "timestamp": "Now", "message": "CRITICAL: AC-992111 overseas IP login — Frankfurt, DE", "severity": "critical"},
    {"id": "a2", "nodeId": "u1", "timestamp": "2m ago", "message": "HIGH VELOCITY: UPI-XYZ exceeded 14 txns/hr threshold", "severity": "high"},
    {"id": "a3", "nodeId": "m2", "timestamp": "5m ago", "message": "FREEZE ALERT: Inter-bank order dispatched for AC-992111", "severity": "critical"},
    {"id": "a4", "nodeId": "m3", "timestamp": "10m ago", "message": "NEW: Shell entity AC-771009 linked to crypto exchange CE-4421", "severity": "high"},
    {"id": "a5", "nodeId": "u3", "timestamp": "18m ago", "message": "PATTERN: Smurfing detected — 3 ATM withdrawals under ₹50K", "severity": "high"},
    {"id": "a6", "nodeId": "v3", "timestamp": "25m ago", "message": "MATCH: SIM +91-88123XXXXX linked to 3 prior complaints", "severity": "medium"},
    {"id": "a7", "nodeId": "u3", "timestamp": "31m ago", "message": "GRAPH UPDATE: Crypto off-ramp node CE-4421 clustered", "severity": "medium"},
]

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
    return {
        "status": "online",
        "service": "CYBER-DNA Forensic Intelligence API",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/api/graph")
def get_graph():
    # Merge current freeze statuses
    nodes = []
    for n in NODES_DB:
        node_copy = dict(n)
        if node_copy["id"] in FROZEN_NODES and FROZEN_NODES[node_copy["id"]]:
            node_copy["caseStatus"] = "frozen"
        nodes.append(node_copy)
    return {
        "nodes": nodes,
        "edges": EDGES_DB,
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/api/alerts")
def get_alerts():
    return {
        "alerts": ALERTS_DB,
        "count": len(ALERTS_DB)
    }

@app.patch("/api/nodes/{node_id}/freeze")
def freeze_node(node_id: str):
    FROZEN_NODES[node_id] = True
    
    # Broadcast alert
    alert_id = f"a{len(ALERTS_DB) + 1}"
    new_alert = {
        "id": alert_id,
        "nodeId": node_id,
        "timestamp": "Just now",
        "message": f"ENFORCEMENT DISPATCHED: Debit freeze broadcasted for {node_id} under Sec 102 CrPC",
        "severity": "critical"
    }
    ALERTS_DB.insert(0, new_alert)
    
    return {
        "success": True,
        "node_id": node_id,
        "status": "frozen",
        "message": f"Inter-bank debit freeze order broadcasted for {node_id}.",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/api/reports/seizure-brief")
def generate_seizure_brief(req: BriefRequest):
    timestamp = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
    
    # Generate deterministic SHA-256 evidence certificate
    cert_payload = f"{req.node_id}:{req.node_label}:{timestamp}:{json.dumps(req.details, sort_keys=True)}"
    sha256_hash = hashlib.sha256(cert_payload.encode()).hexdigest()

    markdown_report = f"""# CYBER INVESTIGATION EMERGENCY SEIZURE BRIEF
═══════════════════════════════════════════════════════════════════════════════
Generated: {timestamp}
Legal Compliance: Section 65B Indian Evidence Act / Section 91 & 102 CrPC
Evidence Certificate (SHA-256): {sha256_hash}
═══════════════════════════════════════════════════════════════════════════════

[1. TARGET ENTITY PROFILE]
• Entity Name       : {req.node_label}
• Internal Reference: {req.details.get('id', req.node_id)}
• Risk Assessment   : {req.risk.upper()}
• Current Status    : {req.case_status.upper()}
• Centrality Score  : {req.centrality_score}/100

[2. FORENSIC METADATA & BANKING IDENTIFIERS]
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

@app.post("/api/ingest/cdr")
def ingest_cdr(record_count: int = Form(10)):
    return {
        "success": True,
        "parsed_records": record_count,
        "clustered_nodes": 2,
        "message": f"Successfully parsed {record_count} CDR telecom records and updated graph topology."
    }

@app.post("/api/ingest/ledger")
def ingest_ledger(record_count: int = Form(15)):
    return {
        "success": True,
        "parsed_records": record_count,
        "clustered_nodes": 3,
        "message": f"Successfully parsed {record_count} core banking ledger transactions."
    }
