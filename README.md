# CYBER-DNA

> **Forensic Network Analysis & Cryptographic Evidence Engine**  
> Decoupled client-server architecture engineered for sub-second forensic exploration, hardware-accelerated 3D WebGL graph rendering, and tamper-evident cryptographic compliance (Section 65B Indian Evidence Act).

---

## Architecture Overview

- **Frontend (`/frontend`)**: React 19, Vite, Three.js, React Three Fiber, Drei, Tailwind CSS, Lucide Icons.
  - Interactive 3D forensic network scene with BFS Money Trail & CDR call graph visualization.
  - Temporal playback scrubber, suspect ring analysis, live node inspector, debit freeze triggers.
- **Backend (`/backend`)**: FastAPI (Python 3.10+), Uvicorn.
  - Telecom CDR parser and core banking transaction normalizer.
  - Deterministic SHA-256 evidence hasher and Section 65B legal certificate generator.
  - Automated debit freeze simulation (Section 102 CrPC).
- **Documentation (`/document`)**: Product Requirements (PRD), Technical Specifications, Architecture Flow, Design System, Database Schemas, and Implementation Plan.

---

## Quick Start Guide

### 1. Backend Setup (FastAPI)

```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python run.py
```
*API will run at `http://127.0.0.1:8000` with Swagger docs available at `http://127.0.0.1:8000/docs`.*

### 2. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
*Frontend client will run at `http://localhost:5173`.*

---

## Repository Structure

```
project02/
├── backend/            # FastAPI backend service & API endpoints
├── frontend/           # React + Three.js 3D forensic client
├── document/           # Architecture, PRD, TechSpec, Schema docs
├── .gitignore          # Root ignore file
└── README.md           # Project overview and setup instructions
```
