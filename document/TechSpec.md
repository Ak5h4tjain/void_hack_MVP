# CYBER-DNA | Technical Specifications (TechSpec)

---

## 1. Architecture Overview

CYBER-DNA employs a decoupled client-server architecture engineered for sub-second forensic exploration, hardware-accelerated 3D WebGL rendering, and tamper-evident cryptographic compliance.

```mermaid
flowchart TB
    subgraph Client ["Frontend Client (React 19 + Three.js / Vite 8)"]
        UI["Cyber Forensics UI Layer\n(Tailwind CSS v3 + Lucide Icons)"]
        Canvas3D["WebGL 3D Scene (Three.js / R3F / Drei)\n- Stratified 3-Tier Coordinate Engine\n- Lerped Dynamic Particle Flow\n- Emissive Node Spheres & Risk Halos"]
        GraphMath["Client Graph Engine\n- BFS Shortest Path Money Trail\n- Betweenness Centrality Computation\n- Neighborhood 1st/2nd Degree Extraction"]
        StateEngine["Forensic State Manager\n- Time-Travel Historical Scrubber\n- Investigator Annotation Notebook\n- Tool Modes (Select / Trace / Annotate)"]
    end

    subgraph Server ["Backend API Service (FastAPI / Python 3.10+)"]
        API["FastAPI REST Controller\n(Uvicorn ASGI Server)"]
        Sec65B["Forensic Crypto Engine\n- Canonical JSON Serializer\n- Deterministic SHA-256 Hash Generator\n- Section 65B Legal Brief Builder"]
        Enforcement["Banking Enforcement Switch\n- Section 102 CrPC Debit Freeze Handler\n- High-Priority Alert Broadcaster"]
        Ingestion["Ingestion Pipeline\n- Telecom CDR Parser\n- Core Banking Ledger Normalizer"]
    end

    subgraph Storage ["Forensic Data Tier"]
        DB[(In-Memory Forensic Graph DB\nNodes, Edges, Alerts, Freeze Register)]
    end

    UI --> StateEngine
    StateEngine --> Canvas3D
    StateEngine --> GraphMath
    StateEngine <-->|"REST JSON / Environment Contract"| API
    API --> Sec65B
    API --> Enforcement
    API --> Ingestion
    API <--> DB
```

---

## 2. Technology Stack & Specifications

### 2.1 Frontend Stack

| Technology | Version | Rationale |
| :--- | :--- | :--- |
| **React** | `^19.2.8` | High-performance concurrent rendering engine with optimized tree reconciliation for forensic state. |
| **Vite** | `^8.3.0` | Next-generation fast frontend tooling, native ESM bundling, and ultra-fast Hot Module Replacement (HMR). |
| **Three.js** | `^0.186.0` | Production standard WebGL 3D graphics library for rendering complex node-link topologies. |
| **@react-three/fiber (R3F)** | `^9.7.0` | Declarative Three.js abstraction for React, allowing seamless lifecycle and state integration with 3D elements. |
| **@react-three/drei** | `^10.7.8` | Production helpers: `OrbitControls`, `Line`, and distance-scaled `Html` 3D projection tags. |
| **Tailwind CSS** | `^3.4.19` | Utility-first styling framework with custom forensic cyber tokens and responsive breakpoints. |
| **tailwindcss-animate** | `^1.0.7` | Keyframe micro-animations for pulsing risk badges, drawer slides, and glowing borders. |
| **Lucide React** | `^1.45.0` | Comprehensive vector icon library for cybercrime, financial forensics, and security workflows. |
| **Oxlint** | `^1.81.0` | High-performance Rust-based linter ensuring static code quality and strict syntax adherence. |

### 2.2 Backend Stack

| Technology | Version | Rationale |
| :--- | :--- | :--- |
| **Python** | `>= 3.10` | Robust backend runtime with native typing and high-speed cryptographic libraries. |
| **FastAPI** | `>= 0.100.0` | High-throughput asynchronous REST framework built on Starlette with automatic OpenAPI schema generation. |
| **Uvicorn** | `>= 0.22.0` | Lightning-fast ASGI web server implementation based on `uvloop` and `httptools`. |
| **Pydantic** | `>= 2.0.0` | Rust-backed data validation and serialization ensuring strict schema validation for forensic requests. |
| **python-multipart**| `>= 0.0.6` | Efficient streaming parser for handling multi-part file uploads (CDR files, CSV bank ledgers). |
| **hashlib** | Built-in | Cryptographic engine for deterministic SHA-256 evidence certificate generation under Section 65B. |

---

## 3. 3D Graphics Engine & Performance Architecture

The 3D scene is rendered inside a hardware-accelerated WebGL `<Canvas>` using `@react-three/fiber`.

### 3.1 Spatial Coordinate Mapping
Nodes are partitioned deterministically across the 3D space along the X-axis:
- **Inlet (Victims)**: $X \in [-4.5]$, $Y \in [-2.5, 2.5]$, $Z \in [-2.0, 1.0]$
- **Intermediary (Layering)**: $X \in [-0.5]$, $Y \in [-2.0, 1.2]$, $Z \in [-1.0, 2.2]$
- **Outlet (Mules)**: $X \in [+4.2]$, $Y \in [-3.0, 2.5]$, $Z \in [-0.5, 2.0]$

This horizontal stratification mirrors the natural direction of illicit money laundering, providing investigating officers with intuitive cognitive clarity.

### 3.2 Dynamic Vector Lerping (Particle Flow)
To visualize transaction velocity, money movement along edges is simulated with lerped particle spheres:

$$\vec{P}(t) = \text{lerp}(\vec{S}, \vec{E}, (t \cdot v + \text{offset}) \pmod 1)$$

Where:
- $\vec{S} \in \mathbb{R}^3$: Source node vector coordinates.
- $\vec{E} \in \mathbb{R}^3$: Target node vector coordinates.
- $t$: `clock.elapsedTime` in seconds.
- $v$: Velocity factor ($1.4$ for highlighted paths, $1.0$ for traced trails, $0.55$ for standard edges).
- $\text{offset} \in \{0.0, 0.33, 0.66\}$: Generates a 3-stage animated convoy along each active line.

```typescript
useFrame(({ clock }) => {
  const speed = isHighlighted ? 1.4 : isPath ? 1.0 : 0.55;
  [0, 0.33, 0.66].forEach((off, i) => {
    const t = (clock.elapsedTime * speed + off) % 1;
    refs[i].current?.position.lerpVectors(sv, ev, t);
  });
});
```

### 3.3 Shader & Material Performance Optimizations
1. **Memory Allocations**: Vectors (`sv`, `ev`) and geometries are memoized with `useMemo` to eliminate garbage collection pressure during the 60 FPS render loop.
2. **Emissive Shading**: Standard materials (`MeshStandardMaterial`) utilize `emissiveIntensity` scaling ($0.3$ default to $1.2$ selected) to avoid costly dynamic point lights.
3. **Distance Clamped HTML Projection**: Drei's `<Html>` projection components employ `distanceFactor={14}` and `zIndexRange={[100, 0]}` to prevent billboard text overlapping and maintain crisp typography across zoom levels.

---

## 4. Graph Mathematical Algorithms

### 4.1 Breadth-First Search (BFS) Shortest Trail Traversal
To isolate the exact laundering pipeline between an initial victim complaint and a cash-out mule endpoint, CYBER-DNA implements an unweighted BFS traversal over the active edge adjacency index:

```typescript
function bfsPath(edges: EdgeData[], src: string, tgt: string): string[] {
  const adj = new Map<string, string[]>();
  edges.forEach((e) => {
    if (!adj.has(e.source)) adj.set(e.source, []);
    if (!adj.has(e.target)) adj.set(e.target, []);
    adj.get(e.source)!.push(e.target);
    adj.get(e.target)!.push(e.source);
  });
  const q = [[src]];
  const vis = new Set([src]);
  while (q.length) {
    const p = q.shift()!;
    const n = p[p.length - 1];
    if (n === tgt) return p;
    for (const nb of adj.get(n) || []) {
      if (!vis.has(nb)) {
        vis.add(nb);
        q.push([...p, nb]);
      }
    }
  }
  return [];
}
```

### 4.2 Betweenness Centrality Risk Scoring
To discover hidden money laundering hubs routing disproportionate volumes of victim capital, CYBER-DNA calculates betweenness centrality across all pairs:

$$C_B(v) = \sum_{s \neq v \neq t \in V} \frac{\sigma_{st}(v)}{\sigma_{st}}$$

Normalized to an investigator-friendly scale of $0$ to $100$:

$$S(v) = \text{round}\left(\frac{C_B(v)}{\max_{u \in V} C_B(u)} \times 100\right)$$

Entities scoring $\ge 80$ are automatically promoted to high-risk surveillance priority.

---

## 5. Cryptographic Evidence Specification (Section 65B Compliance)

To guarantee legal admissibility under Section 65B of the Indian Evidence Act, the backend generates an immutable, tamper-evident digital seal.

### 5.1 Deterministic Hashing Pipeline
1. **Canonicalization**: The entity's metadata dictionary is serialized with sorted keys to eliminate non-deterministic JSON field ordering.
2. **Payload Formulation**:
   $$\text{CertPayload} = \text{NodeID} + \text{":"} + \text{NodeLabel} + \text{":"} + \text{Timestamp (UTC)} + \text{":"} + \text{json.dumps}(\text{details}, \text{sort\_keys}=\text{True})$$
3. **SHA-256 Execution**:
   $$\text{EvidenceHash} = \text{SHA-256}(\text{CertPayload})$$
4. **Certificate Embedding**: The resulting 64-character hexadecimal digest is embedded in the header, footer, and digital signature block of the generated markdown seizure brief.

---

## 6. REST API Contract & Endpoint Specifications

### 6.1 `GET /api/health`
Checks backend service availability and system time.
- **Response**:
  ```json
  {
    "status": "online",
    "service": "CYBER-DNA Forensic Intelligence API",
    "version": "1.0.0",
    "timestamp": "2026-09-14T15:20:00.000000"
  }
  ```

### 6.2 `GET /api/graph`
Returns the active nodes and directed edges, merged with live debit freeze statuses.
- **Response**:
  ```json
  {
    "nodes": [
      {
        "id": "v1",
        "type": "victim",
        "label": "Victim A",
        "position": [-4.5, 2.5, 0.5],
        "color": "#3b82f6",
        "details": { "id": "V-1042", "loss": "₹4.2 Lakh", "bank": "HDFC Bank Ltd" },
        "risk": "low",
        "caseStatus": "investigating",
        "amount": 420000
      }
    ],
    "edges": [
      { "source": "v1", "target": "u1", "amount": 420000, "timestamp": "2024-11-01T09:12:00Z" }
    ],
    "timestamp": "2026-09-14T15:20:00.000000"
  }
  ```

### 6.3 `PATCH /api/nodes/{node_id}/freeze`
Dispatches an inter-bank debit freeze order under Section 102 CrPC.
- **Path Parameter**: `node_id` (string)
- **Response**:
  ```json
  {
    "success": true,
    "node_id": "m1",
    "status": "frozen",
    "message": "Inter-bank debit freeze order broadcasted for m1.",
    "timestamp": "2026-09-14T15:21:00.000000"
  }
  ```

### 6.4 `POST /api/reports/seizure-brief`
Generates a Section 65B Indian Evidence Act compliant seizure brief with a SHA-256 certificate.
- **Request Body**: `BriefRequest` (Pydantic model)
- **Response**:
  ```json
  {
    "success": true,
    "sha256": "4a7d1ed414474e4033ac29ccb8653d9b002c7f808ec73d32bb642b58d6015b67",
    "markdown_report": "# CYBER INVESTIGATION EMERGENCY SEIZURE BRIEF\n..."
  }
  ```

### 6.5 `POST /api/ingest/cdr` & `POST /api/ingest/ledger`
Ingests raw telecommunication call detail records and core banking ledgers.
- **Content-Type**: `multipart/form-data`
- **Response**:
  ```json
  {
    "success": true,
    "parsed_records": 10,
    "clustered_nodes": 2,
    "message": "Successfully parsed 10 records and updated graph topology."
  }
  ```

---

## 7. Configuration & Environment Variables

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Base URL for FastAPI backend communication. |
| `PORT` (Backend) | `8000` | Port for the Uvicorn ASGI server. |
| `PORT` (Frontend) | `5173` | Local development port for the Vite development server. |

---

## 8. Build, Packaging & Production Optimization

1. **Frontend Optimization**:
   ```bash
   cd frontend
   npm run build
   ```
   Generates a minified production bundle in `frontend/dist/` with chunk splitting for Three.js and Lucide icons.
2. **Backend Execution**:
   ```bash
   cd backend
   python run.py
   ```
   Launches Uvicorn listening on `0.0.0.0:8000` with auto-reload in development.
