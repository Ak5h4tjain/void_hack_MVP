# CYBER-DNA | Design System & UI/UX Specifications (Design.md)

---

## 1. Design Philosophy

CYBER-DNA operates at the intersection of **High-Tech Cyberpunk Forensics** and **Enterprise Banking Reliability**. Cyber investigators operate in high-stress environments where clarity, high contrast, and zero ambiguity are paramount.

### Core Visual Principles:
1. **Spatial Hierarchy Over Flat Data**: Complex multi-hop financial transactions are rendered spatially in a 3D coordinate space rather than collapsed into dense 2D spreadsheets.
2. **Intentional Semantic Coloration**: Colors convey immediate operational meaning. Blue always means Victim/Inlet; Amber always means Layering/Intermediary; Red always means Cash-Out/Mule.
3. **High Information Density with Visual Rest**: Crucial metrics (FIRs, loss amounts, IP addresses, IMEIs) are directly accessible while non-essential elements are cleanly grouped in tabbed drawers.
4. **Hardware-Accelerated Feedback**: Selection, path tracing, and status updates trigger fluid 3D emissive pulses and particle velocity accelerations.

---

## 2. Color Palette & Design Tokens

### 2.1 Semantic 3-Tier Layer Palette

| Layer | Hex Code | Tailwind Class | 3D Glow Emissive | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Victim / Inlet** | `#3b82f6` | `bg-blue-500` / `text-blue-400` | `emissive: #3b82f6` | Complainants, victims, initial fraud losses, FIR complainants. |
| **Intermediary / Layering** | `#f59e0b` | `bg-amber-500` / `text-amber-400` | `emissive: #f59e0b` | High-velocity UPI VPAs, co-branded virtual accounts, digital wallets. |
| **Mule / Outlet** | `#ef4444` | `bg-red-500` / `text-red-400` | `emissive: #ef4444` | Cash-out nominal accounts, ATM withdrawal points, crypto P2P off-ramps. |

### 2.2 Operational Highlights & Action Tokens

| Token Name | Hex Code | Visual Expression | Purpose |
| :--- | :--- | :--- | :--- |
| **Selection Cyan** | `#06b6d4` | Glow `shadow-[0_0_14px_rgba(6,182,212,0.8)]` | Currently selected active inspection target. |
| **Trail Trace Purple**| `#a855f7` | Pulsing purple glow (`#d946ef` edge particles) | Active BFS money trail path traversal. |
| **Multi-Select Amber**| `#f59e0b` | Amber outline & pulsing sphere | Grouped suspect nodes selected via Shift+Click. |
| **Neighbor Cyan** | `#38bdf8` | Subtle cyan edge highlight | Direct 1st-degree upstream and downstream peers. |
| **Annotation Yellow** | `#facc15` | Floating overhead sphere indicator | Node has active investigator sticky note. |
| **Frozen Magenta** | `#ec4899` | Padlock badge & frozen border | Node has active Section 102 CrPC debit freeze. |

### 2.3 Surface & Canvas Tokens

#### Cyber Dark Mode (Default)
- **Deep Background**: `#020617` (`slate-950`)
- **Panel / Drawer Surface**: `#0f172a` (`slate-900` / `bg-slate-900/90` with `backdrop-blur-md`)
- **Card / Group Surface**: `#1e293b` (`slate-800`)
- **Subtle Border**: `#334155` (`slate-700/50`)
- **Primary Text**: `#f8fafc` (`slate-50`)
- **Secondary Text**: `#94a3b8` (`slate-400`)

#### Court-Ready Light Mode
- **Canvas Background**: `#f8fafc` (`slate-50`)
- **Panel Surface**: `#ffffff` (`bg-white/95`)
- **Card Surface**: `#f1f5f9` (`slate-100`)
- **Subtle Border**: `#cbd5e1` (`slate-300`)
- **Primary Text**: `#0f172a` (`slate-900`)
- **Secondary Text**: `#475569` (`slate-600`)

---

## 3. Typography & Numerical Representation

### 3.1 Font Families
- **Primary Interface**: Inter / system sans-serif (`font-sans`) — Clean legibility across small metric badges.
- **Forensic & Data Monospace**: JetBrains Mono / Fira Code / monospace (`font-mono`) — Used for:
  - Bank Account Numbers (`XX5412`)
  - UPI Handles (`xyz@bank`)
  - Telecommunication IMEIs / IMSIs
  - Section 65B SHA-256 Hashes
  - Monetary values with Indian numbering formatting (`₹4,20,000`)

### 3.2 Tabular Numbers
All financial amounts and transaction counts utilize tabular figures (`font-variant-numeric: tabular-nums` via `tabular-nums font-mono`) to prevent layout shifts during live balance updates.

---

## 4. 3D WebGL Canvas Specifications

### 4.1 Spatial Grid & Stratified Layout
Nodes are organized along a horizontal directional flow from left to right:
- **X = -4.5**: Inlet (Victim Accounts)
- **X = -0.5**: Layering (Intermediary Gateways & VPAs)
- **X = +4.2**: Outlet (Mules & Crypto Off-Ramps)

```
        Y-Axis (Elevation)
          ▲
          │       [v1]          [u1]          [m1]
          │   (Victim A)     (UPI: xyz)    (Mule A/C 1)
          │
          │       [v3]          [u3]          [m2]
  ────────┼─────────────────────────────────────────► X-Axis (Direction of Fund Flow)
 -4.5     │   (Victim C)      (VA-401)     (Mule A/C 2)   +4.2
 (Inlet)  │
          │       [v2]          [u2]          [m3]
          │   (Victim B)    (Wallet 999)   (Crypto Nexus)
          ▼
        Z-Axis (Depth: -2.0 to +2.2)
```

### 4.2 3D Geometry & Material Specs

| Element | Geometry | Material | Radius / Size | Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Standard Node** | `SphereGeometry(32, 32)` | `MeshStandardMaterial` (Roughness: 0.2, Metalness: 0.75) | `r = 0.38` | Base resting state; static color matching tier. |
| **Neighbor Node** | `SphereGeometry(32, 32)` | `MeshStandardMaterial` | `r = 0.46` | Emissive: `0.55`; subtle breathing animation. |
| **Traced Path Node** | `SphereGeometry(32, 32)` | `MeshStandardMaterial` | `r = 0.52` | Emissive: `0.9`; color: `#a855f7` (Electric Purple). |
| **Selected Node** | `SphereGeometry(32, 32)` | `MeshStandardMaterial` | `r = 0.62` | Emissive: `1.2`; sinusoidal scale pulse (`Math.sin(t * 5) * 0.12`). |
| **Risk Halo** | `SphereGeometry(32, 32)` | `MeshBasicMaterial` (Transparent, `opacity: 0.09`, `BackSide`) | Critical: `r = 1.5`<br>High: `r = 1.1` | Pulsing halo around severe money laundering nodes. |
| **Annotation Dot**| `SphereGeometry(12, 12)` | `MeshBasicMaterial` (`#facc15` Yellow) | `r = 0.12` | Positioned at $[X, Y + 0.85, Z]$; rapid alert pulse. |
| **Edge Line** | Drei `<Line>` | `LineBasicMaterial` | `lineWidth: 1` (default)<br>`lineWidth: 3` (traced) | Connects source and target nodes with directional opacity. |
| **Edge Particle** | `SphereGeometry(8, 8)` | `MeshBasicMaterial` (Transparent) | `r = 0.06` to `0.09` | 3 lerped particles per edge moving along the vector. |

### 4.3 3D-to-2D Projected HTML Labels
Using Drei's `<Html distanceFactor={14} center>`:
- **Default**: `bg-slate-900/80 text-white/90 border border-slate-700/50 backdrop-blur-sm text-[10px]`
- **Selected**: `bg-cyan-500 text-black shadow-[0_0_14px_rgba(6,182,212,0.8)] border border-cyan-200`
- **Traced Path**: `bg-purple-600 text-white border border-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.6)]`

---

## 5. UI Layout Grid & Structural Blueprint

The CYBER-DNA cockpit is structured into a 5-zone viewport:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ ZONE 1: TOP STATS & TOOLBAR (h-14 | 56px)                                              │
│ [CYBER-DNA Logo] | [Loss: ₹15.1L] [Frozen: ₹8.4L] [Mules: 3] | [Select][Trace][Note] | [Theme] │
├─────────────────────┬────────────────────────────────────────────┬─────────────────────┤
│ ZONE 2: LEFT PANEL  │ ZONE 3: CENTER 3D CANVAS                   │ ZONE 4: RIGHT PANEL │
│ (w-80 | 320px)      │ (flex-1 | Dynamic WebGL Viewport)          │ (w-96 | 384px)      │
│                     │                                            │                     │
│ • Search Filter     │   • Stratified 3D Node Mesh                │ • Entity Dossier    │
│ • Layer Toggles     │   • Animated Flow Particles                │ • Centrality Score  │
│ • Severity Filters  │   • OrbitControls (360° Rotate/Zoom)       │ • Flow Metrics      │
│ • Centrality Rank   │   • Right-Click Context Menu               │ • Timeline Ledger   │
│ • Ingest Triggers   │   • Selection Glow & Trace Trails          │ • 1-Click Freeze    │
│ • Threat Feed       │                                            │ • 65B Seizure Brief │
├─────────────────────┴────────────────────────────────────────────┴─────────────────────┤
│ ZONE 5: BOTTOM FLOATING TIMELINE SCRUBBER (h-16 | 64px)                                │
│ [Play/Pause] [1x/2x/5x] | [=================●===================] | [Active Time Slice]│
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Component Style Guide

### 6.1 Buttons & Interactive Controls
- **Primary Forensic Action (Freeze)**:
  `bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)] font-bold text-xs uppercase tracking-wider py-2 px-4 rounded-lg transition-all`
- **Legal Export Action (Dossier)**:
  `bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] font-semibold text-xs py-2 px-4 rounded-lg`
- **Tool Selector (Active)**:
  `bg-cyan-500/20 text-cyan-300 border border-cyan-500/60 shadow-[0_0_10px_rgba(6,182,212,0.2)]`
- **Tool Selector (Inactive)**:
  `bg-slate-800/60 hover:bg-slate-700/60 text-slate-400 border border-slate-700/40`

### 6.2 Forensic Badge Semantics
- **Critical Risk**: `bg-red-950/80 text-red-400 border border-red-800/60 font-mono text-[10px] px-2 py-0.5 rounded`
- **High Risk**: `bg-amber-950/80 text-amber-400 border border-amber-800/60 font-mono text-[10px] px-2 py-0.5 rounded`
- **Frozen Status**: `bg-pink-950/80 text-pink-400 border border-pink-800/60 font-mono text-[10px] px-2 py-0.5 rounded`
- **Investigating**: `bg-blue-950/80 text-blue-400 border border-blue-800/60 font-mono text-[10px] px-2 py-0.5 rounded`

---

## 7. Modal Windows & Popovers

### Section 65B Legal Seizure Brief Modal
- **Backdrop**: `bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4`
- **Window Container**: `bg-slate-900 border border-cyan-500/40 rounded-xl shadow-[0_0_40px_rgba(6,182,212,0.25)] max-w-3xl w-full max-h-[85vh] flex flex-col`
- **Header**: High-visibility legal header displaying the deterministic SHA-256 seal with 1-click clipboard copy.
- **Body**: Scrollable markdown preview with monospaced Section 91 & Section 102 statutory mandates.
- **Footer**: `flex justify-end gap-3 p-4 bg-slate-950/60 border-t border-slate-800` housing "Download Markdown" and "Print Dossier".
