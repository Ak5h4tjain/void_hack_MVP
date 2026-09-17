# CYBER-DNA

<div align="center">

![CYBER-DNA Banner](https://img.shields.io/badge/CYBER--DNA-Forensic%20Graph%20Intelligence-06b6d4?style=for-the-badge&logo=shield&logoColor=white)

**3D Financial Fraud Tracer & Tamper-Evident Section 65B Cryptographic Evidence Engine**

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![DuckDB](https://img.shields.io/badge/DuckDB-OLAP%20Storage-FFF000?style=flat-square&logo=duckdb&logoColor=black)](https://duckdb.org)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL%203D-black?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org)
[![NetworkX](https://img.shields.io/badge/NetworkX-Graph%20Theory-blue?style=flat-square)](https://networkx.org)
[![Section 65B Certified](https://img.shields.io/badge/Legal%20Compliance-Section%2065B%20Evidence%20Act-emerald?style=flat-square)](document/Rules.md)
[![Status](https://img.shields.io/badge/Build-Passing-brightgreen?style=flat-square)](document/tracker.md)

</div>

---

## 📌 Executive Summary

Modern organized financial fraud syndicates siphon victim funds through 3 to 7 intermediary accounts and cash out at ATMs in **under 20 minutes**. Investigating officers in police cyber cells currently spend **3 to 5 days** manually reconciling flat CSV bank statements and telecom logs across mismatched formats.

**CYBER-DNA** transforms fragmented banking transactions and telecom Call Detail Records (CDR) into a real-time, hardware-accelerated **3D stratified directed graph**. With sub-second **BFS Money Trail tracing**, automated **Mule Ring cycle detection**, 1-click **Section 102 CrPC inter-bank debit freeze broadcasting**, and **Section 65B Indian Evidence Act compliant seizure dossiers** with deterministic SHA-256 evidence seals, CYBER-DNA collapses multi-day fraud investigations into **sub-minute actionable enforcement**.

---

## 🚀 Instant 1-Click Launch (Hackathon Live Demo)

### Windows (Double-Click or Command Line)
```cmd
run_demo.bat
```
*Or via PowerShell:*
```powershell
.\run_demo.ps1
```
*This automatically boots the FastAPI backend on port 8000, Vite frontend on port 5173, and launches your default browser.*

---

## 🛠️ Manual Setup

### 1. Backend Service (FastAPI + Embedded DuckDB)
```bash
cd backend
pip install -r requirements.txt
python run.py
```
- API Base: `http://127.0.0.1:8000`
- Interactive Swagger API Docs: `http://127.0.0.1:8000/docs`
- Run Correlator Test Suite: `python test_correlator.py`

### 2. Frontend Client (React 19 + Three.js + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Client Web Interface: `http://localhost:5173`
- Production Minified Build: `npm run build`

---

## 🎬 2-Minute Judge Winning Demo Flow

| Time | Operation | Key Action & What to Show |
| :---: | :--- | :--- |
| **0:00 - 0:25** | **3D Spatial Stratification** | Orbit 3D scene. Point out **Blue Victims (Left)** $\to$ **Amber Layering Conduits (Center)** $\to$ **Red Cash-Out Mules (Right)**. Note particle flow velocity. |
| **0:25 - 0:50** | **BFS Money Trail Tracing** | Press <kbd>T</kbd> for Trace Mode. Click Victim A (`v1`) and Mule A/C 2 (`m2`). Shortest path illuminates in glowing purple. |
| **0:50 - 1:15** | **Mule Ring Cycles & Centrality** | Toggle 2D view or inspect `u1`. Highlight Betweenness Centrality (85/100) and detected closed-loop elementary cycles (`Mule-Hunt`). |
| **1:15 - 1:35** | **Section 102 CrPC Debit Freeze** | Select suspect `m1`. Press <kbd>F</kbd> or click **"Transmit Freeze Order"**. Node locks into magenta padlock and live alert fires. |
| **1:35 - 2:00** | **Section 65B Seizure Dossier** | Click **"Generate 65B Seizure Brief"**. Show court-ready markdown dossier with deterministic **SHA-256 evidence certificate**. |

*Full Hackathon Script & Judge Q&A Guide:* **[`document/HackathonPitchAndDemo.md`](document/HackathonPitchAndDemo.md)**

---

## 🏛️ System Architecture

```mermaid
flowchart TB
    subgraph Frontend ["Client Presentation Tier (React 19 + Vite 8)"]
        Canvas3D["Hardware-Accelerated 3D WebGL Scene\n(Three.js / React Three Fiber / Drei)"]
        View2D["2D Directed Money Trail View\n(ReactFlow Custom Nodes)"]
        GraphMath["Client Forensic Graph Engine\n(BFS Trail / Betweenness Centrality)"]
        TimeTravel["Historical Time-Travel Scrubber\n(Multi-Speed 0.5x - 3x Playback)"]
    end

    subgraph Backend ["Forensic API Tier (FastAPI / Python 3.10+)"]
        API["FastAPI REST & Ingestion Controllers"]
        GraphEngine["NetworkX MultiDiGraph Engine\n(Cycle Detection / Flow Conservation)"]
        Parser["Forensic Log Ingestion Parser\n(Cellyzer CDR / Predictive Ledger Model)"]
        Sec65B["Deterministic SHA-256 Crypto Engine\n(Section 65B Admissible Brief Builder)"]
    end

    subgraph Storage ["Forensic Analytical Database"]
        DB[(Embedded DuckDB Columnar Database\nManifests, Transactions, CDRs, Nodes, Edges)]
    end

    Frontend <-->|"REST API / Offline Local Fallback"| Backend
    Backend <--> DB
```

---

## ⚖️ Legal & Regulatory Compliance

- **Section 65B, Indian Evidence Act, 1872**: Canonicalized deterministic SHA-256 evidence hashing guaranteeing zero-tampering chain of custody.
- **Section 102, Code of Criminal Procedure (CrPC), 1973**: Statutory police authority to order inter-bank debit freeze on suspect accounts.
- **Section 91, Code of Criminal Procedure (CrPC), 1973**: Formal legal summons for bank KYC, account opening forms, and CCTV footage.
- **Section 67C, Information Technology Act, 2000**: Mandate for preservation of electronic records, IP logs, and subscriber logs for 180 days.
- **I4C / 1930 Helpline Integration**: Standardized against Indian Cybercrime Coordination Centre (MHA) reporting schemas.

---

## 📚 Complete Project Documentation Index

All technical, legal, architectural, and presentation specifications:

| Document | File Path | Focus Area |
| :--- | :--- | :--- |
| 🎯 **Hackathon Pitch & Demo** | [`document/HackathonPitchAndDemo.md`](document/HackathonPitchAndDemo.md) | **30-sec pitch, 2-min demo script, judge Q&A, and scoring alignment** |
| 🔬 **Research & Resources** | [`document/ResearchAndResources.md`](document/ResearchAndResources.md) | **Master citations: Mule-Hunt, Cellyzer, PaySim, legal acts & datasets** |
| 📋 **Product Requirements (PRD)** | [`document/PRD.md`](document/PRD.md) | User personas, 3-tier layering model, statutory scope & functional specs |
| ⚙️ **Technical Specifications** | [`document/TechSpec.md`](document/TechSpec.md) | 3D WebGL formulas, lerp equation, BFS algorithm, REST contracts |
| 🔄 **Application Flow** | [`document/AppFlow.md`](document/AppFlow.md) | Investigator user journeys, decision flowcharts, operational diagrams |
| 🎨 **Design System** | [`document/Design.md`](document/Design.md) | Cyber dark & light mode tokens, typography, 3D emissive materials |
| 📜 **Rules & Standards** | [`document/Rules.md`](document/Rules.md) | Section 65B rules, 60 FPS WebGL rules, PII privacy masking rules |
| 🗄️ **Database Schema** | [`document/Schema.md`](document/Schema.md) | DuckDB DDL schemas, ER diagrams, Pydantic data validation models |
| 🗺️ **Implementation Roadmap** | [`document/implementationPlan.md`](document/implementationPlan.md) | 4-phase execution plan, milestone deliverables & technical mitigations |
| 📊 **Project Tracker & Bugs** | [`document/tracker.md`](document/tracker.md) | Feature matrix, backend endpoint verification, and bug logs |

---

## ⌨️ Keyboard Shortcuts for Live Presentation

| Key | Operation | Action |
| :---: | :--- | :--- |
| <kbd>S</kbd> | **Select Mode** | Default node inspection and camera orbit |
| <kbd>T</kbd> | **Trace Mode** | Click Source then Target to compute BFS Money Trail |
| <kbd>A</kbd> | **Annotate Mode** | Add investigator sticky notes to any node |
| <kbd>F</kbd> | **Freeze Action** | Immediate Section 102 CrPC debit freeze on selected node |
| <kbd>Space</kbd>| **Play / Pause** | Toggle historical time-travel timeline playback |
| <kbd>Esc</kbd> | **Clear** | Clear active paths, selections, and highlights |

---

<div align="center">
<b>CYBER-DNA — Void Hack MVP</b><br>
<i>Engineered for State Cyber Cells, Bank FRM Units, and Judicial Admissibility.</i>
</div>
