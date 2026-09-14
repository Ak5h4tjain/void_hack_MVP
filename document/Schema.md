# CYBER-DNA | Data Schemas & API Contracts (Schema.md)

---

## 1. Core Forensic Graph Entities

CYBER-DNA’s data model reflects complex multi-hop financial transactions, mobile telecom metadata, and law enforcement case statuses.

### 1.1 TypeScript Type Definitions

```typescript
export type NodeType = "victim" | "intermediary" | "mule";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type CaseStatus = "new" | "investigating" | "escalated" | "frozen";
export type ToolMode = "select" | "trace" | "annotate";
export type RightTab = "dossier" | "flow" | "timeline" | "connections" | "notes";

export interface TxRecord {
  id: string;
  timestamp: string;
  amount: number;
  description: string;
  status: "flagged" | "cleared" | "frozen";
  date: Date;
}

export interface NodeData {
  id: string;
  type: NodeType;
  label: string;
  position: [number, number, number];
  color: string;
  details: Record<string, string>;
  risk: RiskLevel;
  caseStatus: CaseStatus;
  amount: number;
  transactions: TxRecord[];
}

export interface EdgeData {
  source: string;
  target: string;
  amount: number;
  timestamp?: string;
  date: Date;
}

export interface AlertItem {
  id: string;
  nodeId?: string;
  timestamp: string;
  message: string;
  severity: "critical" | "high" | "medium";
}
```

---

## 2. Entity Details Field Schemas by Layer

Each node stores a dynamic `details: Record<string, string>` dictionary reflecting forensic attributes:

### 2.1 Victim / Inlet Node Details (`type: "victim"`)
```json
{
  "id": "V-1042",
  "complaint": "Fake Stock Trading Scam",
  "loss": "₹4.2 Lakh",
  "contact": "+91-98765XXXXX",
  "fir": "FIR-2024-ND-089",
  "ip": "103.21.144.92",
  "bank": "HDFC Bank Ltd",
  "account": "XX5412"
}
```

### 2.2 Intermediary / Layering Node Details (`type: "intermediary"`)
```json
{
  "id": "UPI-XYZ",
  "volume": "14 Txns/hr",
  "linked": "3 Complaints",
  "flag": "High Velocity Layering",
  "bank": "Kotak Mahindra (VPA)",
  "device": "Samsung SM-A536E (IMEI match)",
  "geo": "Nuh, Haryana",
  "kyc": "Forged Aadhaar (Flagged UIDAI)"
}
```

### 2.3 Mule / Outlet Node Details (`type: "mule"`)
```json
{
  "id": "AC-992111",
  "bank": "Metro Union Bank",
  "branch": "Jaipur Central / MI Road",
  "flag": "Overseas IP Access (Frankfurt VPN)",
  "holder": "Sunil Enterprises (Proprietorship)",
  "opened": "28 Days Ago",
  "status": "Debit Frozen",
  "atmTrail": "Wire to Binance P2P Merchant"
}
```

---

## 3. Backend Pydantic Schemas (`backend/main.py`)

### 3.1 `BriefRequest`
Pydantic model validating requests to generate a Section 65B seizure brief:

```python
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field

class BriefRequest(BaseModel):
    node_id: str = Field(..., description="Target node identifier, e.g. 'm2'")
    node_label: str = Field(..., description="Human-readable node label, e.g. 'Mule A/C 2'")
    details: Dict[str, Any] = Field(..., description="Forensic metadata and banking identifiers")
    risk: str = Field(..., description="Risk tier: low, medium, high, critical")
    case_status: Optional[str] = Field("investigating", description="Case disposition")
    centrality_score: Optional[int] = Field(0, description="Normalized Betweenness Centrality (0-100)")
    transactions: Optional[List[Dict[str, Any]]] = Field(default=[], description="Linked transaction records")
    notes: Optional[str] = Field("", description="Investigator qualitative remarks")
```

### 3.2 `BriefResponse`
```json
{
  "success": true,
  "sha256": "4a7d1ed414474e4033ac29ccb8653d9b002c7f808ec73d32bb642b58d6015b67",
  "markdown_report": "# CYBER INVESTIGATION EMERGENCY SEIZURE BRIEF\n..."
}
```

---

## 4. REST API Endpoint Specifications

### 4.1 Graph Feed (`GET /api/graph`)
- **Method**: `GET`
- **Path**: `/api/graph`
- **Output Schema**:
```json
{
  "nodes": [
    {
      "id": "string",
      "type": "victim | intermediary | mule",
      "label": "string",
      "position": [0.0, 0.0, 0.0],
      "color": "#hex",
      "details": {},
      "risk": "low | medium | high | critical",
      "caseStatus": "new | investigating | escalated | frozen",
      "amount": 0
    }
  ],
  "edges": [
    {
      "source": "string",
      "target": "string",
      "amount": 0,
      "timestamp": "ISO-8601 UTC"
    }
  ],
  "timestamp": "ISO-8601 UTC"
}
```

### 4.2 Threat Alerts (`GET /api/alerts`)
- **Method**: `GET`
- **Path**: `/api/alerts`
- **Output Schema**:
```json
{
  "alerts": [
    {
      "id": "a1",
      "nodeId": "m2",
      "timestamp": "Now",
      "message": "CRITICAL: AC-992111 overseas IP login — Frankfurt, DE",
      "severity": "critical"
    }
  ],
  "count": 1
}
```

### 4.3 Debit Freeze Dispatch (`PATCH /api/nodes/{node_id}/freeze`)
- **Method**: `PATCH`
- **Path**: `/api/nodes/{node_id}/freeze`
- **Output Schema**:
```json
{
  "success": true,
  "node_id": "m2",
  "status": "frozen",
  "message": "Inter-bank debit freeze order broadcasted for m2.",
  "timestamp": "2026-09-14T15:30:00.000000"
}
```

---

## 5. Ingestion Pipeline Schemas

### 5.1 Call Detail Record (CDR) Ingestion Schema
Format accepted by `/api/ingest/cdr` for telecom intelligence correlation:

| Column / Field Name | Data Type | Example | Mandatory | Description |
| :--- | :--- | :--- | :--- | :--- |
| `calling_number` | String (E.164) | `+919876543210` | Yes | Suspect or complainant phone number |
| `called_number` | String (E.164) | `+919123456780` | Yes | Target phone number |
| `imei` | String (15 digits) | `864920040192841` | Yes | International Mobile Equipment Identity |
| `imsi` | String (15 digits) | `404450192837461` | No | International Mobile Subscriber Identity |
| `cell_tower_id` | String | `DEL-NOI-TWR-892` | Yes | Cellular base transceiver station ID |
| `latitude` | Float | `28.6139` | No | Geolocation latitude |
| `longitude` | Float | `77.2090` | No | Geolocation longitude |
| `call_duration` | Integer | `184` | Yes | Duration in seconds |
| `call_type` | Enum (`VOICE`,`SMS`) | `VOICE` | Yes | Telecommunication service type |
| `timestamp` | ISO-8601 UTC | `2024-11-06T10:15:30Z` | Yes | Call timestamp |

### 5.2 Core Banking Ledger Ingestion Schema
Format accepted by `/api/ingest/ledger` for batch statement reconciliation:

| Column / Field Name | Data Type | Example | Mandatory | Description |
| :--- | :--- | :--- | :--- | :--- |
| `txn_id` | String | `TXN8829104` | Yes | Core banking unique transaction reference |
| `rrn` | String | `431092819281` | Yes | Bank Retrieval Reference Number |
| `channel` | Enum (`UPI`,`IMPS`,`NEFT`,`RTGS`,`ATM`) | `UPI` | Yes | Payment system channel |
| `sender_account` | String | `50100412891` | Yes | Originating debit account |
| `sender_ifsc` | String (11 chars) | `HDFC0001042` | Yes | Originating bank IFSC code |
| `sender_vpa` | String | `victim@hdfc` | No | Originating UPI virtual address |
| `receiver_account` | String | `99201928410` | Yes | Destination credit account |
| `receiver_ifsc` | String (11 chars) | `KKBK0000192` | Yes | Destination bank IFSC code |
| `receiver_vpa` | String | `xyz@bank` | No | Beneficiary UPI virtual address |
| `amount` | Decimal(12,2) | `420000.00` | Yes | Transferred sum in INR |
| `txn_timestamp` | ISO-8601 UTC | `2024-11-01T09:12:00Z` | Yes | Execution timestamp |
| `narrative` | String | `UPI-P2P-xyz@bank` | No | Bank statement passbook remark |

---

## 6. Target Property Graph Schema (Neo4j / Cypher Mapping)

For production enterprise deployment, the in-memory graph is designed to map directly to a property graph database (e.g., Neo4j):

```cypher
// Node Labels & Properties
(:Entity:Victim {
  id: "v1",
  label: "Victim A",
  fir_number: "FIR-2024-ND-089",
  loss_inr: 420000,
  ip_address: "103.21.144.92",
  bank_name: "HDFC Bank Ltd"
})

(:Entity:Intermediary {
  id: "u1",
  label: "UPI: xyz@bank",
  vpa: "xyz@bank",
  velocity_txns_hr: 14,
  device_imei: "Samsung SM-A536E",
  geo_location: "Nuh, Haryana"
})

(:Entity:Mule {
  id: "m2",
  label: "Mule A/C 2",
  account_number: "AC-992111",
  bank_name: "Metro Union Bank",
  status: "FROZEN",
  frozen_timestamp: datetime("2026-09-14T15:21:00Z")
})

// Relationship Type
(v1)-[:TRANSFERRED {
  amount: 420000,
  channel: "UPI",
  timestamp: datetime("2024-11-01T09:12:00Z"),
  rrn: "431092819281"
}]->(u1)
```
