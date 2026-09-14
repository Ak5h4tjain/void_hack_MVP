# CYBER-DNA | Product Requirements Document (PRD)

---

## 1. Document Control & Metadata

| Field | Value |
| :--- | :--- |
| **Product Name** | **CYBER-DNA** (3D Financial Fraud Tracer & Forensic Intelligence Platform) |
| **Document Version** | `1.0.0` |
| **Document Status** | Approved / Baseline |
| **Target Release** | v1.0.0 Core Forensic Suite |
| **Target Audience** | Cybercrime Police Stations, State Cyber Cells, Bank Fraud Risk Management (FRM) Units, Financial Intelligence Unit (FIU-IND) |
| **Legal Framework** | Section 65B Indian Evidence Act, Section 91 & Section 102 Code of Criminal Procedure (CrPC), Section 67C IT Act |

---

## 2. Executive Summary

Financial cybercrime in digital economies has shifted toward automated, high-velocity fund layering across fragmented banking switches, UPI VPAs, prepaid digital wallets, and mule account networks. Traditional tabular ledgers and 2D spreadsheets fail to provide cyber investigators with immediate spatial awareness of how illicit funds disperse within minutes of victim compromise.

**CYBER-DNA** is an interactive, hardware-accelerated 3D financial fraud tracer designed for law enforcement, banking intelligence units, and financial forensic analysts. It transforms complex, multi-hop banking transactions, telecom call detail records (CDR), and victim FIR complaints into a real-time, 3-tier directed graph. With automated Breadth-First Search (BFS) money trail tracing, Betweenness Centrality scoring, instantaneous Section 102 CrPC inter-bank debit freeze broadcasting, and cryptographically verifiable Section 65B Indian Evidence Act seizure briefs, CYBER-DNA collapses multi-day fraud investigations into sub-minute actionable enforcement.

---

## 3. Problem Statement & Operational Challenges

1. **Velocity of Fund Layering**: Modern scam syndicates (e.g., Fake Stock Trading, Part-Time Telegram Task scams, Customs Impersonation) siphon victim funds through 3 to 7 intermediary accounts within 10 to 30 minutes, converting proceeds into ATM cash withdrawals or crypto P2P tokens before an FIR is officially registered.
2. **Tabular Cognitive Overload**: Investigating Officers (IOs) routinely review hundreds of lines of CSV bank statements across multiple formats (IMPS, NEFT, RTGS, UPI, AePS). Identifying common pooling accounts or shared shell entities in raw tables is slow and prone to human error.
3. **Delayed Inter-Bank Freeze Action**: Broadcasting freeze requests across diverse banking nodal desks typically takes 24 to 72 hours via email or manual letters, allowing cash-out mules to empty accounts.
4. **Court Evidence Inadmissibility**: Electronic records must satisfy strict chain-of-custody and certification criteria under Section 65B of the Indian Evidence Act. Manual dossier assembly often lacks tamper-evident cryptographic hashes, risking legal rejection during trial.

---

## 4. Target User Personas

### Persona 1: Inspector Vikram Singh (Cyber Crime Police Station Investigating Officer)
- **Role**: Primary Investigator leading FIR inquiries into organized cyber fraud syndicates.
- **Pain Points**: Needs immediate visual clarity on where the stolen funds went, which accounts to freeze immediately, and court-admissible dossiers under Sec 65B Indian Evidence Act.
- **Key CYBER-DNA Use**: BFS money trail tracing, 1-click Section 102 CrPC debit freeze broadcast, and automated seizure brief generation with SHA-256 hash.

### Persona 2: Priya Nair (Fraud Risk Management / Bank Nodal Officer)
- **Role**: Banking Intelligence Officer monitoring suspicious UPI handles, velocity anomalies, and mule account networks.
- **Pain Points**: Receiving fragmented freeze notices without context; inability to track upstream victim sources or downstream cash-out nexus.
- **Key CYBER-DNA Use**: Betweenness Centrality inspection to identify high-velocity pooling hubs, automated CDR/ledger ingestion, and real-time alert triage.

### Persona 3: Aniket Mehta (FIU / Central Agency Forensics Specialist)
- **Role**: Senior Analyst tracking systemic money laundering rings, crypto off-ramps, and shell company shell structures.
- **Pain Points**: Analyzing large-scale historical transaction dumps across multiple banks and telecom providers over extended time windows.
- **Key CYBER-DNA Use**: Time-travel historical scrubber, neighborhood multi-node selection, and cross-border IP/IMEI clustering.

---

## 5. System Topology: The 3-Tier Layering Model

CYBER-DNA arranges financial entities in a 3D stratified coordinate space along the X-axis:

```
[ INLET LAYER (X ≈ -4.5) ]      [ INTERMEDIARY LAYER (X ≈ -0.5) ]      [ OUTLET LAYER (X ≈ +4.2) ]
┌─────────────────────────┐     ┌───────────────────────────────┐     ┌───────────────────────────┐
│     Victim Accounts     │     │      Layering & Pooling       │     │     Mule & Cash-Out       │
│  - Complainant A (Loss) │────>│  - High-Velocity UPI VPAs    │────>│  - Nominal Mule Accounts │
│  - Complainant B (Loss) │────>│  - Virtual Accounts (VA)      │────>│  - ATM Cash-Out Nodes     │
│  - Complainant C (Loss) │────>│  - Prepaid Wallets (PPI)      │────>│  - Crypto P2P Exchanges   │
└─────────────────────────┘     └───────────────────────────────┘     └───────────────────────────┘
```

1. **Inlet Layer (Victims)**: Complainant bank accounts, loss amounts, registered police FIR numbers, complainant IP addresses, and bank IFSC details.
2. **Intermediary Layer**: High-velocity transaction layering nodes including UPI Virtual Payment Addresses (VPAs), co-branded fintech virtual accounts, and prepaid digital wallets exhibiting rapid fund pass-through.
3. **Outlet Layer (Mules)**: Cash-out endpoints including newly opened nominal savings accounts, overseas VPN-accessed accounts, ATM withdrawal clusters, and cryptocurrency P2P arbitrage merchants.

---

## 6. Functional Requirements & Feature Specifications

### 6.1 Hardware-Accelerated 3D Graph Visualization
- **FR-01**: Render nodes as 3D spheres with dynamic radius reflecting status and centrality.
- **FR-02**: Color-code nodes by tier: Victims (`#3b82f6` Blue), Intermediaries (`#f59e0b` Amber), Mules (`#ef4444` Crimson).
- **FR-03**: Animated dynamic particle streams along directed edges to visualize the speed and direction of financial movement.
- **FR-04**: Pulsing risk halos surrounding high-risk and critical-risk entities.
- **FR-05**: Full 3D camera navigation: rotate, pan, and zoom via Three.js OrbitControls with automated distance-scaled HTML node labels.

### 6.2 Algorithmic Graph Analytics
- **FR-06 (Breadth-First Search Trail Tracing)**: Allow investigator to select a Source (e.g., Victim A) and Target (e.g., Mule A/C 2) in Trace Mode. Compute and render the exact shortest intermediate path with high-visibility purple pulsing edges (`#a855f7`) and glow particles.
- **FR-07 (Betweenness Centrality Scoring)**: Compute betweenness centrality across the network graph on a normalized scale (0 to 100). Identify critical laundering bottleneck hubs that route disproportionately high proportions of syndicate capital.
- **FR-08 (Neighborhood Extraction)**: Select any node to immediately isolate and display 1st-degree and 2nd-degree connected entities with directional fund tallies.

### 6.3 Historical Time-Travel Scrubber
- **FR-09**: Provide a playback bar allowing investigators to scrub across the fraud timeline from the earliest transaction to the latest.
- **FR-10**: Support Play, Pause, Step-Forward, and variable playback speeds (1x, 2x, 5x).
- **FR-11**: Filter visible edges and real-time alerts dynamically based on the active timeline cursor.

### 6.4 Enforcement & Legal Automation
- **FR-12 (Instant Section 102 CrPC Debit Freeze)**: Allow investigators to dispatch a debit freeze command directly from the 3D canvas or dossier drawer. Update the node status to `frozen`, lock outgoing edges, and append an immediate high-severity broadcast alert.
- **FR-13 (Section 65B Indian Evidence Act Seizure Brief)**:
  - Generate a complete legal seizure dossier formatted in compliance with Section 65B Indian Evidence Act, Section 91 CrPC (production of records), and Section 102 CrPC.
  - Calculate a deterministic cryptographic **SHA-256 hash** over the entity profile, timestamp, metadata, and transaction records.
  - Provide 1-click Markdown download and clean print-ready preview for submission to court or bank nodal authorities.

### 6.5 Threat Feed & Ingestion Engine
- **FR-14 (Real-Time Threat Alert Feed)**: Live chronological stream of fraud anomalies (critical overseas IP logins, smurfing patterns, velocity threshold violations).
- **FR-15 (Telecom CDR Ingestion)**: Ingestion interface for parsing Call Detail Records, extracting suspect IMEI, IMSI, and cell tower coordinates to correlate mobile devices with digital banking sessions.
- **FR-16 (Core Banking Ledger Ingestion)**: Batch ingestion of core banking CSV/JSON ledgers to dynamically update graph topology and edge weights.

### 6.6 Investigator Workspace & Collaboration
- **FR-17**: Interactive tool modes: `select` (investigation & Shift+Click multi-select), `trace` (BFS pathfinding), and `annotate` (visual on-node notes).
- **FR-18**: Right-click context menu for rapid operational actions on any node.
- **FR-19**: Persistent investigator notebook tab allowing officers to record case remarks, suspect aliases, and intelligence leads.
- **FR-20**: Theme switcher with high-contrast Cyber Dark mode and Court-Ready Light mode.

---

## 7. Non-Functional Requirements (NFRs)

| Category | Specification |
| :--- | :--- |
| **Performance** | WebGL 3D Canvas must maintain **60 FPS** on standard enterprise hardware (integrated GPU). Graph algorithms (BFS, Centrality) must execute in **< 15ms** for graphs up to 1,000 nodes. |
| **API Latency** | REST endpoints (`/api/graph`, `/api/alerts`, `/api/nodes/{id}/freeze`) must return responses in **< 100ms** at $P_{95}$. |
| **Offline Resilience** | If the backend service is offline, the frontend must gracefully fall back to its internal forensic mock database without crashing or losing UI interactivity. |
| **Data Integrity** | Section 65B evidence hashes must be computed deterministically using standard SHA-256 over canonicalized JSON payloads. |
| **Security & Privacy** | Personally Identifiable Information (PII) such as phone numbers, bank accounts, and Aadhaar numbers must be masked by default in the visual interface (`+91-98765XXXXX`, `XX5412`). |
| **Cross-Platform Compatibility** | Compatible with modern Chromium-based browsers (Chrome 115+, Edge 115+, Brave) and Firefox 120+ with WebGL 2.0 support. |

---

## 8. Key Performance Indicators (KPIs) & Success Metrics

1. **Mean Time to Asset Freeze (MTTF)**: Reduce the time from identifying a suspicious beneficiary account to dispatching a Section 102 CrPC freeze notice from **48 hours to under 60 seconds**.
2. **Investigation Throughput**: Enable a single investigating officer to analyze and summarize a 15-node multi-tier fraud syndicate in **under 5 minutes** (compared to 3 hours with traditional spreadsheets).
3. **Legal Admissibility Rate**: Achieve **100% compliance** with court-accepted Section 65B electronic evidence certification standards via verifiable SHA-256 digital seals.
4. **Fund Recovery Ratio**: Increase the proportion of victim funds frozen prior to ATM/crypto cash-out by **> 40%**.

---

## 9. Assumptions, Constraints & Out-of-Scope

### Assumptions
- Investigating officers possess standard jurisdictional authority under the Code of Criminal Procedure.
- Participating commercial banks and payment aggregators expose electronic freeze intake channels or SFTP/API switches.

### Constraints
- Initial deployment operates in hybrid on-premise / air-gapped cyber cell environments; cloud telemetry must be disabled in sensitive crime branches.

### Out-of-Scope (Version 1.0)
- Direct automated execution of financial recovery reversals (mandated by court magistrate orders, not software).
- Automated live scraping of encrypted messaging platforms (WhatsApp, Telegram).
