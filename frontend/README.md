# CYBER-DNA | 3D Financial Fraud Tracer

CYBER-DNA is an interactive, high-precision 3D financial fraud tracer designed for cybercrime investigators, banking intelligence units, and financial forensics teams.

It tracks fraud trails across:
- **Inlet Layer (Victims)**: Complainant accounts, losses, and registered FIRs.
- **Intermediary Layer**: High-velocity UPI handles, virtual accounts, and digital wallets.
- **Outlet Layer (Mules)**: Cash-out ATMs, shell company accounts, and cross-border routing nodes.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v24)
- **npm**: v9+ (tested on npm v11)

### 2. Installation
```bash
cd frontend
npm install
```

### 3. Running the Development Server
```bash
npm run dev
```
The application will be running at `http://localhost:5173`.

### 4. Building for Production
```bash
npm run build
```
The optimized production bundle will be created in `frontend/dist/`.

---

## 🛠 Tech Stack & Architecture

- **React 19** + **Vite 8**
- **Three.js** + **@react-three/fiber** + **@react-three/drei** (Hardware-accelerated 3D WebGL graph rendering)
- **Tailwind CSS v3** + **tailwindcss-animate** (Dark & Light responsive UI)
- **Lucide React** (Cyber & forensic iconography)
- **Crypto / Forensics**: SHA-256 evidence chain verification, Section 65B Indian Evidence Act compliant seizure brief generator.

---

## 🌐 Backend Integration Contract (Optional)

The frontend runs standalone with built-in mock fallback data. To connect your live backend service, set the environment variable:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Expected backend endpoints:
1. `GET /api/graph`
   - Returns `{ nodes: [...], edges: [...] }`
2. `POST /api/reports/seizure-brief`
   - Request: `{ node_id, node_label, details, risk }`
   - Returns `{ markdown_report: "# SEIZURE BRIEF..." }`
3. `PATCH /api/nodes/:id/freeze`
   - Transmits debit freeze instruction to the corresponding banking switch.
