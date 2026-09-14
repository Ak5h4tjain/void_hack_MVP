# CYBER-DNA | Application Flow & User Journeys (AppFlow)

---

## 1. Overview & Operational Philosophy

CYBER-DNA is structured around an investigator-first operational paradigm. When cybercrime officers receive urgent complaints, every second counts. The application flow minimizes cognitive drag by providing immediate visual spatial orientation, sub-second trail discovery, and streamlined law enforcement actions without navigating complex nested sub-menus.

---

## 2. End-to-End Forensic User Flow

The complete end-to-end investigative workflow is mapped below:

```mermaid
flowchart TD
    Start([Investigator Launches CYBER-DNA]) --> AuthCheck{API Backend\nAccessible?}
    AuthCheck -->|Yes| FetchLive[Fetch Live Graph & Alerts\nGET /api/graph & /api/alerts]
    AuthCheck -->|No / Offline| FallbackMock[Mount Built-In Offline\nForensic Mock State]
    
    FetchLive --> Render3D[Render 3D Stratified Canvas\nInlet -> Intermediary -> Outlet]
    FallbackMock --> Render3D

    Render3D --> Triage[Review Top Incident Stats\nTotal Loss | Frozen Funds | Active Mules]
    
    Triage --> ActionSelection{Investigative Action}

    %% Branch A: Search & Filter
    ActionSelection -->|Filter Syndicate| SearchFilter[Search Account / VPA / FIR\nFilter by Tier, Risk & Status]
    SearchFilter --> HighlightNodes[Highlight Matching Nodes in 3D]

    %% Branch B: 3D Exploration & Selection
    ActionSelection -->|Direct 3D Inspection| OrbitExplore[Orbit, Pan, Zoom 3D Camera]
    OrbitExplore --> NodeSelect[Click Node on 3D Canvas]
    NodeSelect --> OpenDossier[Open Right Inspector Drawer\nInspect KYC, Devices, Geo-IP, Centrality]

    %% Branch C: Trace Trail
    ActionSelection -->|Follow the Money| TraceMode[Switch to 'Trace' Tool Mode]
    TraceMode --> SelectSource[Click Victim Source Node]
    SelectSource --> SelectTarget[Click Mule Target Node]
    SelectTarget --> BFSCompute[Client Graph Engine Computes BFS Path]
    BFSCompute --> RenderTrail[Illuminate Path in Glowing Purple\nAccelerate Edge Particles]

    %% Branch D: Time-Travel
    ActionSelection -->|Temporal Analysis| TimeTravel[Scrub Timeline Slider / Hit Play]
    TimeTravel --> FilterTimeSlice[Filter Visible Edges & Alerts\nby Active Timestamp]

    %% Convergence to Enforcement
    OpenDossier --> DecisionFreeze{Grounds for\nSec 102 CrPC Freeze?}
    HighlightNodes --> DecisionFreeze
    RenderTrail --> DecisionFreeze

    DecisionFreeze -->|Yes| DispatchFreeze[Click 'Dispatch Freeze Sec 102 CrPC'\nor Right-Click -> Debit Freeze]
    DispatchFreeze --> CallFreezeAPI[PATCH /api/nodes/:id/freeze]
    CallFreezeAPI --> NodeFrozen[Node Status -> FROZEN\nBroadcast Red Alert to Stream]

    NodeFrozen --> GenDossier[Click 'Generate 65B Seizure Brief']
    DecisionFreeze -->|No / Audit| GenDossier
    
    GenDossier --> CallReportAPI[POST /api/reports/seizure-brief]
    CallReportAPI --> HashCert[Compute Deterministic SHA-256 Seal\nEmbed Legal Headers]
    HashCert --> ShowModal[Display Verified Dossier Modal]
    ShowModal --> ExportFile[Export .MD / Print for Magistrate Court & Bank Nodal Desk]
    ExportFile --> End([Case Action Completed])
```

---

## 3. Step-by-Step Operational Workflow

### Step 1: Initialization & Data Resolution
1. The application boots and evaluates the `VITE_API_BASE_URL` environment variable.
2. An asynchronous ping is dispatched to `GET /api/health`.
3. If the FastAPI service responds, live nodes, edges, and alerts are fetched via `GET /api/graph` and `GET /api/alerts`.
4. If the service is unreachable (e.g., in an isolated cyber forensic lab without network access), the system seamlessly mounts the internal static forensic dataset. No error dialogs block the officer.

### Step 2: Global Threat Triage (Top Metrics Bar)
The investigator immediately reviews four real-time intelligence telemetry indicators:
- **Total Fraud Loss**: Aggregate financial loss across all registered victim FIRs (e.g., ₹15,10,000).
- **Recovered / Frozen**: Capital successfully locked before cash-out (e.g., ₹8,40,000).
- **Active Mules**: Number of flagged cash-out accounts currently un-frozen.
- **Critical Alerts**: Active high-severity notifications requiring immediate operational intervention.

### Step 3: Layered Graph Exploration & Filtering
1. **Search Bar**: The officer enters a search term (e.g., `AC-992111`, `xyz@bank`, `Laxmi Nagar`, or `FIR-2024-ND-089`). The matching node is immediately selected and centered.
2. **Layer Filters**: Toggle visibility of **Victims** (Blue), **Intermediaries** (Amber), or **Mules** (Red).
3. **Risk Level Filters**: Filter nodes by severity: `Critical`, `High`, `Medium`, or `Low`.
4. **Status Filters**: Filter nodes by case disposition: `New`, `Investigating`, `Escalated`, or `Frozen`.

### Step 4: 3D Canvas Spatial Interaction
- **Left-Click & Drag**: Orbit the 3D scene in 360 degrees.
- **Right-Click & Drag**: Pan the camera across horizontal and vertical axes.
- **Scroll Wheel**: Zoom into specific clusters (e.g., dense UPI virtual account networks).
- **Node Click**: Selects an entity. The selected sphere scales up with a bright cyan emissive glow (`#06b6d4`), while non-connected entities are gently dimmed (`opacity: 0.15`) to isolate the active nexus.
- **Shift + Click**: Enables multi-node selection for grouping suspect accounts.

### Step 5: Fraud Trail Pathfinding (`Trace` Tool Mode)
1. Officer clicks the **Trace** button on the top toolbar (hotkey `T`).
2. Officer clicks the starting node (e.g., `Victim A`). A banner prompts: *"Source selected: Victim A. Click any target node to trace the fraud trail."*
3. Officer clicks the suspected endpoint (e.g., `Mule A/C 2`).
4. The client graph engine executes Breadth-First Search (BFS), isolating the exact intermediary hops (e.g., `Victim A` $\rightarrow$ `UPI: xyz@bank` $\rightarrow$ `Mule A/C 2`).
5. Traversed nodes glow electric purple (`#a855f7`), and the connecting edges pulse with high-velocity purple particle streams (`#d946ef`).

### Step 6: Historical Time-Travel & Playback
1. Officer views the bottom floating timeline bar spanning the earliest transaction date to the present.
2. **Scrubber Drag**: Dragging the timeline slider backwards hides all transactions that occurred after that timestamp, rewinding the graph state to show how the fraud originated.
3. **Playback Controls**: Clicking **Play** runs the time-travel simulation forward at `1x`, `2x`, or `5x` speed. As new transactions appear, their corresponding edges illuminate and alerts trigger in real time.

### Step 7: Context Menu Actions (Right-Click)
Right-clicking any 3D node triggers an instantaneous context menu with rapid actions:
- 🔒 **Debit Freeze (Sec 102 CrPC)**: Instant freezing without opening drawers.
- ⚡ **Trace Path From Here**: Sets the node as the source for trail tracing.
- 📝 **Add Forensic Note**: Opens a fast sticky annotation prompt.
- 👁 **View Connected Nodes**: Filters view to direct 1st-degree neighbors.
- 📋 **Export Node Dossier**: Directly generates the Section 65B brief.

### Step 8: Multi-Tab Forensic Inspector Drawer (Right Panel)
When an entity is selected, the right panel opens with 5 specialized forensic tabs:

| Tab Name | Purpose & Contents |
| :--- | :--- |
| **Dossier** | Complete KYC records, account number, IFSC, branch, linked FIR complaints, device IMEI, geo-IP coordinates, Betweenness Centrality score, and 1-click debit freeze button. |
| **Flow** | High-level financial breakdown: total inbound funds, total outbound disbursements, pass-through velocity, and smurfing indicators. |
| **Timeline** | Chronological audit ledger of all debit/credit transactions linked to the entity with status tags (`flagged`, `cleared`, `frozen`). |
| **Connections** | Tabular listing of all 1st and 2nd degree upstream and downstream accounts with individual transaction sums. |
| **Notes** | Persistent investigator scratchpad for recording intelligence leads, phone numbers, and informant remarks. |

### Step 9: Section 102 CrPC Debit Freeze Action
1. Officer clicks **"Broadcast Debit Freeze (Sec 102 CrPC)"**.
2. A `PATCH /api/nodes/{id}/freeze` request is dispatched to the backend.
3. The node's `caseStatus` updates to `frozen` with a locked padlock badge.
4. A high-priority red alert is injected into the real-time notification stream: *"ENFORCEMENT DISPATCHED: Debit freeze broadcasted for AC-992111 under Sec 102 CrPC"*.

### Step 10: Section 65B Indian Evidence Act Dossier Generation
1. Officer clicks **"Generate 65B Seizure Brief"**.
2. The system packages node metadata, KYC parameters, risk score, centrality index, linked transactions, and investigator notes.
3. A `POST /api/reports/seizure-brief` request is submitted to the backend.
4. The backend computes the deterministic SHA-256 evidence certificate and formats a formal court seizure brief.
5. An interactive modal opens displaying:
   - Certificate Hash with copy button.
   - Formal legal header referencing Sec 65B IEA & Sec 91/102 CrPC.
   - Statutory compliance notices to bank managers under Section 67C IT Act.
   - Actions: **Download .MD** or **Print Seizure Brief**.

### Step 11: External Data Ingestion (CDR & Ledger)
1. Officer clicks **"Ingest Telecom CDR"** or **"Ingest Bank Ledger"** in the left sidebar.
2. Ingestion modal appears supporting file upload or pre-configured batch parsing.
3. Officer confirms batch ingestion.
4. Backend parses records, matches device IMEIs with active bank accounts, clusters suspect nodes, and appends new edges to the 3D canvas.

---

## 4. State Transition Finite State Machine (FSM)

### 4.1 Node Case Status Lifecycle
```
[ NEW ] ──────────> [ INVESTIGATING ] ──────────> [ ESCALATED ] ──────────> [ FROZEN ]
   │                       │                             │                       ▲
   │                       │                             │                       │
   └───────────────────────┴─────────────────────────────┴───────────────────────┘
                               Sec 102 CrPC Debit Freeze Dispatched
```

### 4.2 Interactive Tool Mode State Machine
```
┌──────────────┐      Hotkey: T      ┌─────────────┐
│    SELECT    │ ──────────────────> │    TRACE    │
│  (Default)   │ <────────────────── │ (Pathfinding)│
└──────────────┘      Hotkey: S      └─────────────┘
       ▲                                    ▲
       │             Hotkey: A              │
       └────────────────────────────────────┘
                         │
                         ▼
                  ┌─────────────┐
                  │  ANNOTATE   │
                  │ (Sticky Note)│
                  └─────────────┘
```

---

## 5. Offline & Disconnection Resilience Flow

If the local network fails or the FastAPI server restarts:
1. Network requests catch gracefully via `try/catch` without unhandled Promise rejections.
2. An ambient status badge in the header switches from `● LIVE API` (Green) to `○ LOCAL AIR-GAP MODE` (Amber).
3. Debit freeze actions and investigator notes continue to update the client-side state smoothly.
4. When the API reconnects, the status badge returns to Green automatically.
