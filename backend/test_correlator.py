import os
import json
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_all():
    print("=== 1. Health Check ===")
    res = client.get("/api/health")
    assert res.status_code == 200, res.text
    data = res.json()
    print("Health:", data)
    assert data["database"] == "Embedded DuckDB"
    assert data["node_count"] >= 9

    print("\n=== 2. Graph Retrieval ===")
    res = client.get("/api/graph")
    assert res.status_code == 200
    graph = res.json()
    print(f"Nodes: {len(graph['nodes'])}, Edges: {len(graph['edges'])}, Mule Rings: {len(graph['muleRings'])}")
    assert len(graph["nodes"]) >= 9
    assert len(graph["edges"]) >= 10

    print("\n=== 3. Money Trail BFS Tracing ===")
    res = client.get("/api/graph/money-trail?victim_id=v1&mule_id=m2")
    assert res.status_code == 200
    trail = res.json()
    print(f"Paths from v1 to m2: {trail['path_count']}")
    assert trail["path_count"] >= 1
    print("Sample Path:", trail["paths"][0])

    print("\n=== 4. Mule Rings Analytics ===")
    res = client.get("/api/analytics/mule-rings")
    assert res.status_code == 200
    rings = res.json()
    print(f"Detected Cycles: {rings['count']}")

    print("\n=== 5. Ingest Sample Ledger CSV ===")
    sample_ledger_path = "c:\\Users\\Lenovo\\Desktop\\project02\\frontend\\public\\sample_bank_ledger.csv"
    with open(sample_ledger_path, "rb") as f:
        res = client.post("/api/ingest/ledger", files={"file": ("sample_bank_ledger.csv", f, "text/csv")})
    assert res.status_code == 200
    ingest_res = res.json()
    print("Ledger Ingest Response:", ingest_res)
    assert ingest_res["success"] is True
    assert "sha256" in ingest_res

    print("\n=== 6. Ingest Sample CDR CSV ===")
    sample_cdr_path = "c:\\Users\\Lenovo\\Desktop\\project02\\frontend\\public\\sample_cdr_log.csv"
    with open(sample_cdr_path, "rb") as f:
        res = client.post("/api/ingest/cdr", files={"file": ("sample_cdr_log.csv", f, "text/csv")})
    assert res.status_code == 200
    cdr_res = res.json()
    print("CDR Ingest Response:", cdr_res)
    assert cdr_res["success"] is True

    print("\n=== 7. Section 102 CrPC Debit Freeze ===")
    res = client.patch("/api/nodes/m1/freeze")
    assert res.status_code == 200
    freeze_res = res.json()
    print("Freeze Response:", freeze_res)
    assert freeze_res["status"] == "frozen"

    print("\n=== 8. Section 65B Seizure Brief Generation ===")
    brief_payload = {
        "node_id": "m1",
        "node_label": "Mule A/C 1",
        "details": {"id": "AC-883920", "bank": "Global Trust Bank", "loss": "₹3.2 Lakh"},
        "risk": "critical",
        "case_status": "frozen",
        "centrality_score": 85,
        "transactions": [{"timestamp": "2026-09-14 09:20", "description": "Layering Inflow", "amount": 320000, "status": "flagged"}],
        "notes": "Direct conduit to cash-out ATM network."
    }
    res = client.post("/api/reports/seizure-brief", json=brief_payload)
    assert res.status_code == 200
    brief_res = res.json()
    print("Seizure Brief SHA-256:", brief_res["sha256"])
    assert "Section 65B" in brief_res["markdown_report"]

    print("\nALL BACKEND CORRELATOR TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_all()
