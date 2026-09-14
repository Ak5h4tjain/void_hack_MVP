# CYBER-DNA | Implementation Roadmap & Execution Plan (implementationPlan.md)

---

## 1. Roadmap Overview & Phasing Strategy

The development of CYBER-DNA is structured across four systematic phases, transitioning from a visual 3D proof-of-concept into a production-grade, court-admissible cyber forensic intelligence platform.

```
┌────────────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐
│  PHASE 1: FOUNDATION   │ ───> │   PHASE 2: FORENSICS   │ ───> │  PHASE 3: INGESTION    │ ───> │  PHASE 4: ENTERPRISE   │
│  • 3D WebGL Canvas     │      │  • BFS Trail Tracing   │      │  • Telecom CDR Parser  │      │  • Neo4j Graph DB      │
│  • Stratified 3-Tiers  │      │  • Centrality Scoring  │      │  • Core Banking Ledger │      │  • PKI Digital Sign    │
│  • Particle Flows      │      │  • Sec 102 CrPC Freeze │      │  • Dynamic Topology    │      │  • Multi-Tenant RBAC   │
│  • Base UI Controls    │      │  • Sec 65B Dossier Gen │      │  • Live Alert Feeds    │      │  • PDF Court Exporter  │
└────────────────────────┘      └────────────────────────┘      └────────────────────────┘      └────────────────────────┘
       [ COMPLETED ]                   [ COMPLETED ]                 [ CURRENT ACTIVE ]                [ PLANNED ]
```

---

## 2. Phase Breakdown & Deliverables

### Phase 1: Core 3D Visualization & Foundation [Status: COMPLETED]
- **Milestone 1.1: WebGL 3D Canvas Setup**:
  - Implemented React 19 + Three.js (`@react-three/fiber`, `@react-three/drei`) viewport with OrbitControls.
  - Established 3-tier coordinate layout along the X-axis: Inlet ($-4.5$), Intermediary ($-0.5$), Outlet ($+4.2$).
- **Milestone 1.2: Dynamic Edge Animation**:
  - Built `AnimatedEdge` component with 3 lerped particles visualizing financial movement direction and velocity.
- **Milestone 1.3: Responsive UI Shell**:
  - Constructed Tailwind CSS interface with Top Stats Bar, Left Filter Panel, and Right Inspector Drawer.

---

### Phase 2: Forensic Analytics & Legal Automation [Status: COMPLETED]
- **Milestone 2.1: Graph Algorithmic Engine**:
  - Implemented Breadth-First Search (BFS) shortest-path trail tracing between victim sources and cash-out mules.
  - Implemented normalized Betweenness Centrality algorithm ($0$ to $100$) to surface money laundering bottleneck hubs.
- **Milestone 2.2: Law Enforcement Enforcement Actions**:
  - Added 1-click **Section 102 CrPC Debit Freeze** dispatch via REST API (`PATCH /api/nodes/:id/freeze`).
  - Implemented automatic node locking, badge transitions (`frozen`), and real-time alert injection.
- **Milestone 2.3: Section 65B Indian Evidence Act Dossier Generator**:
  - Built backend report generation endpoint (`POST /api/reports/seizure-brief`).
  - Integrated deterministic **SHA-256 cryptographic evidence certificate** generator over canonicalized entity metadata.
  - Designed print-ready, court-admissible markdown preview and download modal.
- **Milestone 2.4: Temporal Analysis & Theme Support**:
  - Built bottom floating **Historical Time-Travel Scrubber** with Play/Pause and variable speeds (1x, 2x, 5x).
  - Implemented Cyber Dark and Court-Ready Light themes.
  - Added right-click 3D context menu and 5-tab inspector drawer (Dossier, Flow, Timeline, Connections, Notes).

---

### Phase 3: External Ingestion & Live Threat Feeds [Status: CURRENT ACTIVE]
- **Milestone 3.1: Telecom CDR Ingestion Pipeline**:
  - Develop parsing engine for Call Detail Records (CDR) via `POST /api/ingest/cdr`.
  - Extract phone numbers, device IMEIs, IMSIs, and cell tower coordinates to correlate mobile devices with fraudulent banking transactions.
- **Milestone 3.2: Core Banking Ledger Normalization**:
  - Construct batch parser for CSV/JSON banking ledgers via `POST /api/ingest/ledger`.
  - Automatically match sender/receiver accounts, append new nodes/edges, and calculate edge transaction weights dynamically.
- **Milestone 3.3: Real-Time Alert Broadcast Engine**:
  - Implement bidirectional WebSocket or Server-Sent Events (SSE) stream for instantaneous fraud notification delivery.
  - Introduce automated anomaly rules: sudden velocity spikes, smurfing patterns (< ₹50,000 ATM withdrawals), and overseas IP logins.
- **Milestone 3.4: Enhanced Offline Resilience**:
  - Ensure seamless operation in air-gapped forensic laboratories with local persistence using IndexedDB/LocalStorage.

---

### Phase 4: Enterprise Scale, Security & Court Integrations [Status: PLANNED]
- **Milestone 4.1: Property Graph Database Integration**:
  - Migrate in-memory storage to a production graph database (**Neo4j** or **Amazon Neptune**) using Cypher query language.
  - Support multi-million node enterprise crime graphs with persistent relationship properties.
- **Milestone 4.2: PKI Digital Signature (DSC) Integration**:
  - Integrate Indian Information Technology Act compliant Class 3 Digital Signature Certificates (DSC).
  - Enable investigating officers to cryptographically sign generated Section 65B seizure briefs with court-verifiable e-Sign keys.
- **Milestone 4.3: Multi-Tenant Role-Based Access Control (RBAC)**:
  - Implement JWT authentication with fine-grained jurisdictional boundaries:
    - *Cyber Crime Police Station (IO)*: Full graph access, freeze authority, dossier generation.
    - *Bank Nodal Officer*: Account-specific view, internal debit freeze confirmation.
    - *FIU / Central Agency Analyst*: Cross-bank aggregate topology inspection.
- **Milestone 4.4: Advanced AI Smurfing & Circular Loop Detection**:
  - Integrate automated cycle detection algorithms to flag circular laundering loops and rapid fund splitting/layering.
  - Export cases in standard forensic formats: PDF dossiers, GraphML, CSV ledgers.

---

## 3. Milestone Delivery Timeline

| Milestone | Target Horizon | Core Deliverables | Verification Criteria |
| :--- | :--- | :--- | :--- |
| **M1: 3D Visualization** | Done (Q3 2024) | 3D Canvas, OrbitControls, 3-Tier coordinate system, Particle lines | 60 FPS rendering on integrated GPUs |
| **M2: Forensic Core** | Done (Q4 2024) | BFS trail tracing, Centrality scoring, CrPC freeze, 65B SHA-256 dossiers | Sub-second path finding, verifiable SHA-256 seal |
| **M3: Ingestion Feeds** | Current (Q1 2025) | CDR telecom parsing, Core banking CSV ingest, Live threat feed | Batch parsing of 10k transactions in < 2 sec |
| **M4: Enterprise Scale** | Planned (Q2 2025) | Neo4j backend, PKI DSC e-Sign, Multi-tenant RBAC, PDF exporter | Court-certified digital signature validation |

---

## 4. Risk Assessment & Technical Mitigation Matrix

| Identified Technical Risk | Severity | Probability | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **GPU Memory Bottlenecks on Large Graphs (>5,000 nodes)** | High | Medium | Implement spatial level-of-detail (LOD), frustum culling, and instanced mesh rendering (`InstancedMesh`) in Three.js. |
| **Air-Gapped Operation Failure** | High | Low | Standalone fallback mode already built-in; package self-contained Docker images containing local bundled assets. |
| **Legal Challenges to Evidence Integrity** | Critical | Low | Strictly enforce deterministic canonical JSON serialization before computing SHA-256 hashes under Section 65B. |
| **Inter-Bank API Protocol Incompatibilities** | Medium | High | Standardize on normalized REST and SFTP CSV formats aligned with Indian Cyber Crime Coordination Centre (I4C) schemas. |
