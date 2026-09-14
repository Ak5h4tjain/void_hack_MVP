# CYBER-DNA | Project Tracker, Feature Matrix & Bug Log (tracker.md)

---

## 1. Executive Status Summary

| Indicator | Status | Notes |
| :--- | :--- | :--- |
| **Current Stable Version** | `v1.1.0` | Core 3D Visualization, Forensic BFS Tracing, CrPC Freeze, Section 65B Dossier Generator |
| **Development Horizon** | `v1.2.0` | Batch CDR & Core Banking Ledger Ingestion Pipelines, Live Threat Streaming |
| **System Build Status** | 🟢 **PASSING** | Frontend Vite production bundle clean; FastAPI service operational |
| **Overall Health** | 🟢 **STABLE** | Offline fallback operational; 60 FPS WebGL rendering verified |

---

## 2. Comprehensive Feature Status Matrix

| ID | Module | Feature Description | Priority | Status | Target Ver | Notes |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **FEAT-01** | 3D Engine | 3-Tier Stratified Coordinate System (X = -4.5, -0.5, +4.2) | `P0` | 🟢 **Completed** | v1.0.0 | Verified in `NetworkApp.tsx` |
| **FEAT-02** | 3D Engine | Dynamic Edge Particle Flow with Velocity Scaling | `P0` | 🟢 **Completed** | v1.0.0 | Lerped Vector3 points along edges |
| **FEAT-03** | 3D Engine | Pulsing Risk Halos for Critical & High Severity Nodes | `P1` | 🟢 **Completed** | v1.0.0 | Sphere mesh with dynamic opacity |
| **FEAT-04** | 3D Engine | Drei `<Html>` Distance-Clamped Projected Labels | `P1` | 🟢 **Completed** | v1.0.0 | Clamped with `distanceFactor={14}` |
| **FEAT-05** | Graph Math | Breadth-First Search (BFS) Money Trail Path Traversal | `P0` | 🟢 **Completed** | v1.0.0 | Client-side unweighted graph traversal |
| **FEAT-06** | Graph Math | Normalized Betweenness Centrality Risk Scoring (0-100) | `P0` | 🟢 **Completed** | v1.1.0 | Identifies critical laundering bottlenecks |
| **FEAT-07** | Graph Math | 1st & 2nd Degree Neighborhood Subgraph Isolation | `P1` | 🟢 **Completed** | v1.1.0 | Available via selection and context menu |
| **FEAT-08** | Legal / Reg | Section 102 CrPC Debit Freeze Dispatch & Status Locking | `P0` | 🟢 **Completed** | v1.0.0 | Integrated with `PATCH /api/nodes/:id/freeze` |
| **FEAT-09** | Legal / Reg | Section 65B Indian Evidence Act Seizure Dossier Generator | `P0` | 🟢 **Completed** | v1.0.0 | Includes Sec 91/102 CrPC and 67C IT Act |
| **FEAT-10** | Legal / Reg | Deterministic SHA-256 Evidence Seal Certification | `P0` | 🟢 **Completed** | v1.0.0 | Canonical JSON hash embedded in dossier |
| **FEAT-11** | Temporal | Historical Time-Travel Timeline Scrubber | `P1` | 🟢 **Completed** | v1.1.0 | Filters active edges by timestamp |
| **FEAT-12** | Temporal | Multi-Speed Playback Controls (1x, 2x, 5x) | `P2` | 🟢 **Completed** | v1.1.0 | Automatic forward simulation playback |
| **FEAT-13** | UI / Shell | Right-Click 3D Context Menu | `P1` | 🟢 **Completed** | v1.1.0 | Freeze, trace, note, connections, export |
| **FEAT-14** | UI / Shell | 5-Tab Inspector Drawer (Dossier, Flow, Ledger, Peers, Notes) | `P1` | 🟢 **Completed** | v1.0.0 | Fully responsive right-hand drawer |
| **FEAT-15** | UI / Shell | Dual Theme Engine (Cyber Dark & Court-Ready Light) | `P2` | 🟢 **Completed** | v1.1.0 | Contrast optimized for daylight courtrooms |
| **FEAT-16** | Ingestion | Telecom CDR Record Ingestion & Device IMEI Matching | `P1` | 🟡 **In-Progress** | v1.2.0 | Mock endpoint active in `backend/main.py` |
| **FEAT-17** | Ingestion | Core Banking Ledger CSV/JSON Batch Parsing | `P1` | 🟡 **In-Progress** | v1.2.0 | Mock endpoint active in `backend/main.py` |
| **FEAT-18** | Ingestion | Dynamic Graph Topology Expansion on Batch Ingest | `P1` | 🟡 **In-Progress** | v1.2.0 | Connecting uploaded records to canvas |
| **FEAT-19** | Feeds | Live Real-Time Threat Notification Feed | `P1` | 🟢 **Completed** | v1.1.0 | Integrated with `GET /api/alerts` |
| **FEAT-20** | Feeds | WebSocket Bidirectional Alert Streaming | `P2` | 🔵 **Planned** | v1.3.0 | Upgrading polling to persistent sockets |
| **FEAT-21** | Storage | Persistent Property Graph Database (Neo4j Backend) | `P1` | 🔵 **Planned** | v2.0.0 | Replacing in-memory database |
| **FEAT-22** | Security | PKI Digital Signature (DSC e-Sign) for Court Briefs | `P0` | 🔵 **Planned** | v2.0.0 | Class 3 DSC integration for police officers |

---

## 3. Backend API Endpoint Verification Matrix

| Endpoint | Method | Purpose | Implementation Status | Test Status |
| :--- | :---: | :--- | :---: | :---: |
| `/api/health` | `GET` | Health check & system time | 🟢 Implemented | 🟢 Verified |
| `/api/graph` | `GET` | Fetches active nodes, edges & freeze statuses | 🟢 Implemented | 🟢 Verified |
| `/api/alerts` | `GET` | Returns live threat intelligence alert stream | 🟢 Implemented | 🟢 Verified |
| `/api/nodes/{id}/freeze` | `PATCH` | Broadcasts Section 102 CrPC debit freeze | 🟢 Implemented | 🟢 Verified |
| `/api/reports/seizure-brief` | `POST` | Generates SHA-256 certified 65B legal brief | 🟢 Implemented | 🟢 Verified |
| `/api/ingest/cdr` | `POST` | Ingests telecommunication CDR records | 🟡 Prototype | 🟢 Verified |
| `/api/ingest/ledger` | `POST` | Ingests core banking transaction ledgers | 🟡 Prototype | 🟢 Verified |
| `/ws/alerts` | `WS` | Real-time bidirectional alert push | 🔵 Planned | ⚪ Unverified |

---

## 4. Known Issues, Technical Debt & Bug Tracking

| Bug ID | Severity | Component | Issue Description | Workaround / Resolution | Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **BUG-101** | `Medium` | 3D Canvas | Orbiting when clicking directly on HTML label can occasionally blur camera focus | Suppressed pointer events on label container (`pointer-events-none`) | 🟢 **Resolved** |
| **BUG-102** | `Low` | Timeline | Rapid timeline scrubbing can trigger edge particle lerp jumps | Particle positions now clamped to $[0, 1]$ range | 🟢 **Resolved** |
| **BUG-103** | `Low` | Notes Tab | Investigator sticky notes reset upon browser hard refresh in air-gap mode | Persisting notes to browser `localStorage` in upcoming patch | 🟡 **In-Progress** |
| **DEBT-01** | `Medium` | Backend | In-memory `NODES_DB` resets on Uvicorn server restart | Add SQLite / JSON file-backed persistence layer before Neo4j migration | 🟡 **In-Progress** |

---

## 5. Verification & Quality Assurance Checklist

- [x] **Production Bundle Build**: `npm run build` succeeds in under 3.5s with zero syntax warnings.
- [x] **Static Linting**: `oxlint` executed cleanly across all components.
- [x] **60 FPS Performance**: Verified WebGL frame-rates across Intel Iris Xe and Apple Silicon integrated GPUs.
- [x] **Air-Gap Resilience**: Verified UI functionality with backend completely detached (`VITE_API_BASE_URL` unset).
- [x] **Cryptographic Determinism**: Tested SHA-256 certificate generation across multiple runs with identical metadata; output hashes are 100% deterministic.

---

## 6. Release Changelog

### v1.1.0 (Current Release)
- Added normalized Betweenness Centrality computation algorithm.
- Added right-click 3D context menu for rapid operational actions.
- Introduced historical time-travel timeline scrubber with 1x, 2x, 5x speed controls.
- Added dual-mode Cyber Dark and Court-Ready Light themes.
- Added 5-tab inspector drawer (Dossier, Flow, Timeline, Connections, Notes).

### v1.0.0 (Initial Foundation)
- Established 3-tier stratified coordinate system for fraud visualization.
- Built interactive 3D WebGL scene with Three.js and React Three Fiber.
- Implemented Section 102 CrPC debit freeze integration with FastAPI backend.
- Implemented Section 65B Indian Evidence Act seizure brief generation with SHA-256 evidence certification.
- Designed high-contrast cyber forensic dashboard with real-time threat alert feed.
