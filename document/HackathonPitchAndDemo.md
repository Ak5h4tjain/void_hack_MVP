# CYBER-DNA | Hackathon Pitch Deck, Live Demo Script & Presentation Guide

> **Hackathon**: Void Hack MVP  
> **Track**: Cyber Security / FinTech / LegalTech / Public Good  
> **Project Name**: **CYBER-DNA**  
> **Tagline**: *Sub-second 3D Financial Fraud Tracing & Tamper-Evident Section 65B Cryptographic Evidence Engine*

---

## 1. The 30-Second Elevator Pitch

> *"In India, over **₹1,750 Crores** are lost every month to cyber fraud scams—fake stock investments, digital arrests, and Telegram task scams. When a victim is scammed, syndicate operators siphon the stolen money through 5 to 7 intermediary accounts and cash out at ATMs in **under 20 minutes**.*  
> 
> *Today, police cyber cells investigate using flat Excel spreadsheets across different bank formats, taking **3 to 5 days**—long after the money is gone. Even when caught, electronic evidence is routinely dismissed in court because manual screenshots lack legal chain-of-custody.*  
> 
> *Enter **CYBER-DNA**: A 3D spatial forensic intelligence platform that turns fragmented bank statements and telecom CDR logs into a real-time directed graph. With sub-second **BFS Money Trail tracing**, automated **Mule Ring cycle detection**, 1-click **Section 102 CrPC Debit Freezes**, and cryptographically verifiable **Section 65B Indian Evidence Act seizure briefs** with deterministic SHA-256 seals, CYBER-DNA collapses multi-day police investigations into **sub-minute actionable enforcement**."*

---

## 2. The Problem: Anatomy of Financial Cybercrime

```
[VICTIM COMPLAINT] ──> [UPI VPA LAYER] ──> [SHELL CURRENT A/C] ──> [NOMINAL MULES] ──> [ATM / CRYPTO CASH-OUT]
   (₹4.2 Lakh)           (5 Minutes)            (10 Minutes)            (15 Minutes)             (GONE!)
```

1. **Velocity Mismatch**: Funds move in seconds via IMPS/UPI switches; police nodal freeze letters take 24–72 hours.
2. **Tabular Cognitive Blindness**: An Investigating Officer (IO) reviewing 1,000 rows in CSV cannot spot circular laundering loops or shared mule pooling accounts.
3. **Evidence Inadmissibility**: Electronic records fail judicial scrutiny under Section 65B of the Indian Evidence Act if timestamps, server logs, or cryptographic hashes are absent.

---

## 3. The 2-Minute Winning Live Demo Script (Step-by-Step for Judges)

Follow this exact sequence during your booth presentation or stage pitch:

### Phase 1: The Visual Hook (0:00 – 0:25)
- **Action**: Launch the application in **3D WebGL Mode**. Slowly orbit the camera using the mouse.
- **Script**:
  > *"Welcome to CYBER-DNA. Notice how we immediately organize chaotic financial records into a 3-tier stratified spatial coordinate layout: **Blue nodes on the left** are Defrauded Victims; **Amber nodes in the center** are Layering & Pooling Intermediaries; **Crimson nodes on the right** are Terminal Cash-Out Mules.*  
  > *Notice the dynamic particle streams moving along the lines—they visually represent the velocity and direction of stolen capital across the banking switch in real time."*

### Phase 2: Follow the Money (BFS Path Tracing) (0:25 – 0:50)
- **Action**: Press key <kbd>T</kbd> to activate **Trace Mode**. Click **Victim A (`v1`)** then click **Mule A/C 2 (`m2`)**.
- **Script**:
  > *"When a victim registers an FIR, the officer clicks the victim and the target cash-out endpoint. Instantly, our graph engine runs an unweighted Breadth-First Search (BFS) shortest-path traversal. The trail lights up in glowing purple, isolating the exact 3-hop laundering conduit through `u1` and filtering out unrelated background noise."*

### Phase 3: AI Heuristics & Mule Ring Cycle Detection (0:50 – 1:15)
- **Action**: Toggle to **2D Money Trail Mode** (or click on an intermediary node like `u1`). Show the **Centrality Score (85/100)** and **Suspect Mule Rings**.
- **Script**:
  > *"Behind the scenes, we implement heuristics from `Mule-Hunt` and predictive financial fraud models. Our engine automatically calculates Brandes Betweenness Centrality to pinpoint structural bottlenecks and enumerates closed-loop elementary cycles—detecting smurfing syndicates that circulate funds between shell accounts."*

### Phase 4: Instant Enforcement (Section 102 CrPC Freeze) (1:15 – 1:35)
- **Action**: Click on high-risk node `m1`. Press key <kbd>F</kbd> or click the red **"Transmit Freeze Order"** button.
- **Script**:
  > *"Once a mule account is verified, every second counts. With one click, the officer dispatches a Section 102 CrPC debit freeze order to the bank nodal desk. The node immediately locks into a protected magenta padlock status, halting outbound transfers and injecting an urgent alert into the command feed."*

### Phase 5: Court-Admissible Seizure Brief (1:35 – 2:00)
- **Action**: In the right drawer, click **"Generate 65B Seizure Brief"**. The modal pops up with a print-ready markdown document and a 64-character SHA-256 hash.
- **Script**:
  > *"Finally, the legal climax. Section 65B of the Indian Evidence Act requires strict electronic integrity. With one click, CYBER-DNA generates an emergency seizure brief citing Section 102 & 91 CrPC and Section 67C of the IT Act, stamped with a deterministic SHA-256 cryptographic seal. The officer can download it as clean Markdown or print it directly for the judicial magistrate. No tampering, zero delay, 100% court-admissible."*

---

## 4. Key Innovation & Competitive Edge

| Feature | Legacy Forensic Tools (Maltego / Excel) | CYBER-DNA |
| :--- | :--- | :--- |
| **Data Representation** | Flat 2D spreadsheets or messy force-directed hairballs | **Stratified 3-Tier 3D Spatial Coordinates** (Inlet $\to$ Layering $\to$ Outlet) |
| **Render Performance** | Sluggish on large CSVs, high memory overhead | **60 FPS Hardware-Accelerated WebGL** (Three.js/R3F) with zero-GC loop |
| **Trail Discovery** | Manual column filtering & VLOOKUPs | **Sub-second BFS Money Trail & Tarjan Simple Cycles** |
| **Legal Admissibility** | Ad-hoc screenshots (often rejected under Sec 65B) | **Automated Canonical SHA-256 Certificate Generator** |
| **Inter-Bank Freezing** | Manual emails taking 24–72 hours | **Instant 1-Click Section 102 CrPC REST Dispatch** |
| **Operational Privacy** | Raw bank details exposed | **Automatic PII Masking** (Aadhaar, Account, Phone numbers) |
| **Deployment Mode** | Heavy cloud dependencies | **Air-Gapped Offline-First Architecture** with embedded DuckDB |

---

## 5. Technical Architecture Overview

```mermaid
flowchart LR
    subgraph Client ["Frontend (React 19 + Three.js + Vite)"]
        Canvas3D["3D WebGL Canvas\n(Stratified Coordinates)"]
        View2D["2D Flow Graph\n(ReactFlow)"]
        GraphMath["Client BFS & Centrality\nScrubber & Filters"]
    end

    subgraph Server ["Backend Service (FastAPI + Python 3.10+)"]
        API["FastAPI Controller"]
        GraphEngine["NetworkX Engine\n(Mule-Hunt Cycles + Centrality)"]
        Parser["Evidence Parser\n(DuckDB + Pandas + SHA-256)"]
        Sec65B["Section 65B Crypto Sealer"]
    end

    subgraph Storage ["Forensic Tier"]
        DB[(Embedded DuckDB\nFast Analytical Storage)]
    end

    Client <-->|"REST API / Offline Fallback"| Server
    Server <--> DB
```

---

## 6. Hackathon Judging Criteria Alignment

### 1. Innovation & Creativity (Score: 10/10)
- Transforms cold financial audit data into a spatial 3D experience where money flow is immediately perceptible.
- Bridges the gap between **computer science** (graph algorithms) and **Indian criminal law** (Sections 65B, 102 CrPC).

### 2. Technical Execution & Complexity (Score: 10/10)
- Decoupled client-server architecture with React 19, Three.js, React Three Fiber, and FastAPI.
- Embedded OLAP storage via DuckDB for sub-millisecond query execution.
- Strict 60 FPS WebGL optimization: memoized geometries and zero allocations inside `useFrame`.
- 100% test pass rate across backend correlator suites.

### 3. Real-World Impact & Feasibility (Score: 10/10)
- Directly targets the operational pain points of the **MHA Indian Cybercrime Coordination Centre (I4C)**, State Cyber Police Stations, and Bank Fraud Risk Management (FRM) desks.
- Solves the critical 20-minute window before mule cash-outs.

### 4. Polish & Completeness (Score: 10/10)
- Dual themes (Cyber Dark and Court-Ready Light).
- Right-click 3D context menu, 5-tab inspector drawer, historical time-travel scrubber.
- Built-in sample datasets (`sample_bank_ledger.csv`, `sample_cdr_log.csv`).
- Air-gap resilient: works flawlessly online or completely offline.

---

## 7. Hard Questions & Judge Q&A Preparation

#### Q1: "Why 3D? Isn't 2D sufficient for graph visualization?"
> **Answer**: *"2D force-directed graphs suffer from the 'hairball problem'—nodes collapse into a dense, tangled cluster when analyzing hundreds of multi-hop transactions. Our 3D model stratifies entities along the X-axis by their functional role: Inlet (Victims), Intermediary (Layering), and Outlet (Mules). This gives investigators an immediate spatial mental model of where money entered and where it escaped."*

#### Q2: "How does Section 65B hashing work without tampering?"
> **Answer**: *"Under the Supreme Court precedent (*Arjun Panditrao v. Kailash Kushanrao*), electronic evidence must guarantee non-tampering. Our backend canonicalizes the entity dictionary with sorted keys and computes a deterministic SHA-256 digest over the canonical payload and ISO-8601 timestamp. The resulting 64-character hash is permanently embedded into the header, footer, and signature verification block of the court dossier."*

#### Q3: "Can this scale to millions of banking transactions?"
> **Answer**: *"Yes. We use an embedded DuckDB columnar engine capable of scanning tens of millions of rows per second on standard police laptops. On the frontend, we filter subgraphs by timestamp slice and active degrees, with Three.js frustum culling ensuring only visible nodes consume GPU draw calls."*

#### Q4: "What if there is no internet in an evidence room?"
> **Answer**: *"CYBER-DNA is built offline-first. The frontend includes full built-in forensic mock states, local BFS pathing, and local storage persistence. The entire backend runs locally with embedded DuckDB—requiring zero external internet or cloud API access."*
