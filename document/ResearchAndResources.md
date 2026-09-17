# CYBER-DNA | Research, Heuristics & Resource Compendium (ResearchAndResources.md)

---

## 1. Executive Overview

**CYBER-DNA** is engineered at the intersection of **financial graph theory**, **telecommunication forensic heuristics**, **cryptographic chain-of-custody compliance**, and **hardware-accelerated 3D spatial visualization**.

This document serves as the comprehensive repository and master index of all:
1. **Academic, Open-Source & Algorithmic Research** underpinning the fraud detection heuristics.
2. **Statutory & Legal Frameworks** governing electronic evidence admissibility and police seizure powers.
3. **Mathematical & Graph Analytics Formulations** implemented in the detection engines.
4. **Data Specifications & Ingestion Formats** (Bank Ledgers, Telecom CDRs).
5. **Technology Stack & Library Documentation Resources**.
6. **Cross-Reference Map** indicating where each resource is applied across the CYBER-DNA codebase.

---

## 2. Academic & Open-Source Research Baselines

CYBER-DNA integrates domain research from proven forensic intelligence and financial graph mining literature:

### 2.1 Mule-Hunt: Graph Cycle Detection & Flow Conservation
- **Research / Repository**: [`sohamvjadhav/Mule-Hunt`](https://github.com/sohamvjadhav/Mule-Hunt)
- **Core Insights Adapted**:
  - **Elementary Cycle Enumeration**: Detection of closed-loop layering rings ($2 \le \text{length} \le 6$) using directed cycle algorithms (Johnson's/Tarjan's algorithm via NetworkX `simple_cycles`). Illicit funds in smurfing rings are often circulated through shell entities before off-ramping.
  - **Flow Conservation Ratio ($\Phi$)**: Evaluates the ratio of inbound funds to outbound funds passing through an account. Intermediary layering conduits exhibit a flow conservation ratio approaching $1.0$ (near-zero balance retention, rapid fund pass-through):
    $$\Phi(v) = 1.0 - \frac{| \text{InAmount}(v) - \text{OutAmount}(v) |}{\text{TotalFlow}(v) + 1.0}$$
  - **Layering Conduit Scoring**: Identifying mule nodes acting as bridges between inlet victim clusters and outlet cash-out hubs.
- **Code Implementation**: [`backend/graph_engine.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/graph_engine.py#L10-L150) (`detect_cyclical_mule_rings`, `compute_centrality_and_risk`).

### 2.2 Predictive Financial Fraud Detection (PaySim & Ledger Modeling)
- **Research / Repository**: [`abhinavnautiyalDS/A-Predictive-Model-for-Financial-Fraud-Detection`](https://github.com/abhinavnautiyalDS/A-Predictive-Model-for-Financial-Fraud-Detection)
- **Core Insights Adapted**:
  - **Balance Inconsistency & Balance Error**: Fraudulent transactions frequently introduce mathematical discrepancies between stated balance deltas and transfer amounts:
    $$\text{Error}_{\text{orig}} = | (\text{OldBalance}_{\text{orig}} - \text{Amount}) - \text{NewBalance}_{\text{orig}} |$$
  - **Zero-Balance Account Draining**: High-risk flag where an account is completely wiped to zero balance ($\text{NewBalance}_{\text{orig}} = 0$) in a single high-velocity transfer.
  - **Amount-to-Balance Ratio**:
    $$R_{\text{amt/bal}} = \frac{\text{Amount}}{\text{OldBalance}_{\text{orig}} + 1.0}$$
    Ratios $\approx 1.0$ indicate total balance siphoning, typical of compromised victim accounts or emptied mule staging accounts.
- **Code Implementation**: [`backend/parser.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/parser.py#L103-L125) and [`backend/database.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/database.py#L38-L58).

### 2.3 Cellyzer: Telecommunications Call Detail Record (CDR) Forensics
- **Research / Repository**: [`cellyzer`](https://github.com/dilaprath/cellyzer)
- **Core Insights Adapted**:
  - **Reciprocal Contact Graphing**: Identifying high-confidence criminal coordination through mutual call verification (pairs where both $A \to B$ and $B \to A$ occur within the active surveillance window).
  - **Cell Tower Co-Location Analysis**: Spatial-temporal clustering of multiple suspect MSISDNs transmitting through the same Cell Global Identity (CGI) / Base Transceiver Station (BTS) tower and azimuth sector at correlated timestamps.
  - **IMEI Multi-SIM Swapping (Burner Device Detection)**: Flagging hardware devices (IMEI) linked to multiple SIM cards (MSISDNs), indicative of syndicate mule handlers operating burner phones.
- **Code Implementation**: [`backend/parser.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/parser.py#L230-L345).

---

## 3. Legal, Statutory & Regulatory Framework Resources

CYBER-DNA is architected for strict admissibility in Indian courts of law and streamlined cooperation with banking nodal authorities:

| Statute / Regulation | Authority | Operational Scope in CYBER-DNA | Code / Document Reference |
| :--- | :--- | :--- | :--- |
| **Section 65B, Indian Evidence Act, 1872** | Judiciary of India | Statutory requirements for admissibility of electronic records. Mandates deterministic SHA-256 hashing, immutable timestamps, system integrity verification, and digital chain-of-custody sealing. | [`backend/main.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/main.py), [`document/Rules.md`](file:///c:/Users/Lenovo/Desktop/project02/document/Rules.md#L72-L80) |
| **Section 102, Code of Criminal Procedure (CrPC), 1973** | Police / Law Enforcement | Statutory police power to seize property and order financial institutions / banking nodal desks to execute immediate **Debit Freezes** on mule accounts. | [`document/PRD.md`](file:///c:/Users/Lenovo/Desktop/project02/document/PRD.md#L94-L95), [`backend/main.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/main.py) (`/api/nodes/{id}/freeze`) |
| **Section 91, Code of Criminal Procedure (CrPC), 1973** | Police / Courts | Formal requisition and summons for the production of banking account opening forms, KYC records, and IP connection logs. | Embedded in generated Section 65B Seizure Dossier |
| **Section 67C, Information Technology Act, 2000** | Ministry of Electronics & IT (MeitY) | Mandate for telecom and internet intermediaries to preserve electronic cyber records, IP logs, and subscriber logs for a minimum duration of 180 days. | Cited in Seizure Brief Dossier generator |
| **CFCFRMS / 1930 Helpline Framework** | Indian Cyber Crime Coordination Centre (I4C), MHA | SOPs for rapid debit freeze coordination across Indian banks, payment gateways, and fintech aggregators. | Ingestion schemas and alert triage priority models |

---

## 4. Mathematical & Algorithmic Foundations

### 4.1 Breadth-First Search (BFS) Money Trail Traversal
- **Purpose**: Isolates the exact laundering trajectory connecting an initial victim FIR loss to downstream mule cash-out points.
- **Formulation**:
  Let $G = (V, E)$ be the directed financial transaction graph. Given source $s \in V_{\text{victim}}$ and target $t \in V_{\text{mule}}$, the unweighted shortest trail $P = (v_0, v_1, \dots, v_k)$ is computed such that $v_0 = s$, $v_k = t$, and $(v_i, v_{i+1}) \in E$.
- **Path Enumeration**: Employs BFS queue traversal on client-side and `nx.all_simple_paths(G, s, t, cutoff=5)` on backend for multi-path branching.
- **Reference**: [`document/TechSpec.md`](file:///c:/Users/Lenovo/Desktop/project02/document/TechSpec.md#L113-L140), [`backend/graph_engine.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/graph_engine.py#L261-L318).

### 4.2 Brandes Betweenness Centrality Risk Scoring
- **Purpose**: Quantifies which accounts serve as critical bottlenecks routing disproportionate fraud proceeds across the network.
- **Formulation**:
  $$C_B(v) = \sum_{s \neq v \neq t \in V} \frac{\sigma_{st}(v)}{\sigma_{st}}$$
  Where $\sigma_{st}$ is the total number of shortest paths from node $s$ to node $t$, and $\sigma_{st}(v)$ is the count passing through $v$.
  - **Normalization**: Normalized from $0$ to $100$ for investigator cognitive clarity:
    $$S(v) = \text{round}\left(\frac{C_B(v)}{\max_{u \in V} C_B(u)} \times 100\right)$$
- **Reference**: [`document/TechSpec.md`](file:///c:/Users/Lenovo/Desktop/project02/document/TechSpec.md#L142-L153), [`backend/graph_engine.py`](file:///c:/Users/Lenovo/Desktop/project02/backend/graph_engine.py#L164-L169).

### 4.3 Composite Multi-Factor Risk Scoring Formula
The engine derives a unified risk score $R(v) \in [0, 100]$:
$$R(v) = \min\left(100, \, w_{\text{BW}} \cdot S_{\text{BW}}(v) + w_{\text{cycle}} \cdot \mathbb{I}_{\text{cycle}}(v) + w_{\text{flow}} \cdot \Phi(v) + w_{\text{type}} \cdot T(v) + w_{\text{deg}} \cdot D(v)\right)$$
Where:
- $w_{\text{BW}} \cdot S_{\text{BW}} \le 30$ pts (Betweenness centrality)
- $w_{\text{cycle}} \cdot \mathbb{I}_{\text{cycle}} = 25$ pts (Membership in detected closed-loop mule cycle)
- $w_{\text{flow}} \cdot \Phi \le 20$ pts (Pass-through flow conservation ratio)
- $w_{\text{type}} \cdot T \le 15$ pts (Inherent tier role: Mule = 15, Intermediary = 10, Victim = 5)
- $w_{\text{deg}} \cdot D \le 10$ pts (Degree connectivity volume)

### 4.4 3D Particle Lerp Vector Dynamics
- **Purpose**: Dynamic visualization of fund flow velocity and direction along directed 3D spline lines without frame stutter.
- **Formulation**:
  $$\vec{P}(t) = \text{lerp}(\vec{S}, \vec{E}, (t \cdot v + \text{offset}) \pmod 1)$$
  Where $\vec{S}$ is the source 3D vector, $\vec{E}$ is the target 3D vector, and $v$ is the transaction velocity scalar.
- **Reference**: [`document/TechSpec.md`](file:///c:/Users/Lenovo/Desktop/project02/document/TechSpec.md#L82-L103).

---

## 5. Data Assets, Schemas & Sample Resources

The repository includes standard benchmark datasets and database schemas:

### 5.1 Sample Data Files
1. **Core Banking Ledger (`frontend/public/sample_bank_ledger.csv`)**:
   - Fields: `txn_id`, `source_account`, `target_upi_or_account`, `amount`, `timestamp`, `channel`, `ip_address`, `old_balance_orig`, `new_balance_orig`, `old_balance_dest`, `new_balance_dest`, `risk_flag`.
   - File Path: [`frontend/public/sample_bank_ledger.csv`](file:///c:/Users/Lenovo/Desktop/project02/frontend/public/sample_bank_ledger.csv)
2. **Telecom Call Detail Records (`frontend/public/sample_cdr_log.csv`)**:
   - Fields: `call_id`, `caller_msisdn`, `recipient_msisdn`, `timestamp`, `cell_tower_id`, `device_imei`, `call_duration_sec`, `azimuth`.
   - File Path: [`frontend/public/sample_cdr_log.csv`](file:///c:/Users/Lenovo/Desktop/project02/frontend/public/sample_cdr_log.csv)

### 5.2 Embedded DuckDB Relational Forensic Storage
The storage layer utilizes embedded **DuckDB** for analytical queries:
- `evidence_manifest`: Tamper-evident registry of ingested files and SHA-256 hashes.
- `bank_transactions`: Normalized transactions with balance ratios and zero-drain flags.
- `telecom_cdrs`: CDR logs with reciprocity flags and cell tower co-location IDs.
- `graph_nodes`: 3D coordinates, risk scores, freeze states, and betweenness scores.
- `graph_edges`: Directed financial and telecom links.
- `suspect_mule_rings`: Identified closed-loop layering cycles.
- Full DDL Schema Documentation: [`document/Schema.md`](file:///c:/Users/Lenovo/Desktop/project02/document/Schema.md)

---

## 6. Technology Stack & External Documentation Links

### 6.1 Frontend Technologies
- **React 19**: [React Official Documentation](https://react.dev/) — High-performance concurrent rendering engine.
- **Vite 8**: [Vite Documentation](https://vitejs.dev/) — Next-generation ESM build tool.
- **Three.js**: [Three.js Documentation](https://threejs.org/docs/) — WebGL 3D graphics library.
- **@react-three/fiber (R3F)**: [React Three Fiber Docs](https://docs.pmnd.rs/react-three-fiber/) — Declarative Three.js for React.
- **@react-three/drei**: [Drei Documentation](https://github.com/pmndrs/drei) — Camera controls, line shaders, and distance-clamped projected `<Html>` tags.
- **Tailwind CSS v3**: [Tailwind CSS Documentation](https://tailwindcss.com/docs) — Utility styling with custom cyber forensic theme tokens.
- **Lucide Icons**: [Lucide React Icons](https://lucide.dev/icons/) — Cyber and forensic UI vector iconography.

### 6.2 Backend & Data Science Technologies
- **FastAPI**: [FastAPI Documentation](https://fastapi.tiangolo.com/) — Modern asynchronous REST framework.
- **DuckDB**: [DuckDB Python Documentation](https://duckdb.org/docs/) — Fast in-process analytical SQL database.
- **NetworkX**: [NetworkX Algorithms Guide](https://networkx.org/documentation/stable/) — Graph analytics, betweenness centrality, PageRank, simple cycles.
- **Pandas**: [Pandas Documentation](https://pandas.pydata.org/docs/) — High-speed tabular ingestion and parsing.
- **Uvicorn**: [Uvicorn ASGI Documentation](https://www.uvicorn.org/) — ASGI web server.
- **Pydantic v2**: [Pydantic Docs](https://docs.pydantic.dev/) — Strict schema validation and serialization.

---

## 7. Project Documentation Cross-Reference Map

All operational, design, technical, and tracking documentation files in the repository:

| Document | Path | Primary Purpose |
| :--- | :--- | :--- |
| **Research & Resources** | [`document/ResearchAndResources.md`](file:///c:/Users/Lenovo/Desktop/project02/document/ResearchAndResources.md) | Master research, heuristic citations, legal references & resource directory |
| **Product Requirements** | [`document/PRD.md`](file:///c:/Users/Lenovo/Desktop/project02/document/PRD.md) | User personas, legal framework, 3-tier topology & functional specs |
| **Technical Specifications** | [`document/TechSpec.md`](file:///c:/Users/Lenovo/Desktop/project02/document/TechSpec.md) | Architecture diagrams, 3D math, lerp formulas, BFS, REST contracts |
| **Application Flow** | [`document/AppFlow.md`](file:///c:/Users/Lenovo/Desktop/project02/document/AppFlow.md) | Investigator workflow diagrams, triage paths, freeze sequence |
| **Design System** | [`document/Design.md`](file:///c:/Users/Lenovo/Desktop/project02/document/Design.md) | 3-tier color palettes, cyber dark/light mode tokens, typography |
| **Project Rules & Guidelines**| [`document/Rules.md`](file:///c:/Users/Lenovo/Desktop/project02/document/Rules.md) | Section 65B rules, 3D 60 FPS WebGL rules, PII privacy masking |
| **Database Schema** | [`document/Schema.md`](file:///c:/Users/Lenovo/Desktop/project02/document/Schema.md) | DuckDB DDL schemas, ER diagrams, Pydantic model definitions |
| **Implementation Plan** | [`document/implementationPlan.md`](file:///c:/Users/Lenovo/Desktop/project02/document/implementationPlan.md) | 4-phase execution roadmap, delivery milestones & risk matrix |
| **Project Tracker & Bug Log** | [`document/tracker.md`](file:///c:/Users/Lenovo/Desktop/project02/document/tracker.md) | Feature completion matrix, endpoint verification, changelog |
| **Root Readme** | [`README.md`](file:///c:/Users/Lenovo/Desktop/project02/README.md) | Quickstart guide, setup commands, and architectural summary |
