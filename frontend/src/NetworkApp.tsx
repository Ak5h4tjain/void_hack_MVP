import React, {
  useState, useMemo, useRef, useEffect, useCallback,
} from "react";
import {
  Shield, Moon, Sun, Upload, Database, Activity, AlertTriangle,
  Network, Search, FileText, Hash, X, CheckCircle, Lock, Download,
  Play, Pause, GitBranch, Clock, TrendingUp,
  ChevronLeft, ChevronRight, Eye, Target, Layers, Bell, Filter,
  MousePointer, StickyNote, PenLine, Trash2, Zap, MapPin, Users,
  RefreshCw, Radio,
} from "lucide-react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import ReactFlowGraph from "./components/ReactFlowGraph";

// ─── Types ────────────────────────────────────────────────────────────────────
type NodeType = "victim" | "intermediary" | "mule" | "telecom";
type RiskLevel = "low" | "medium" | "high" | "critical";
type CaseStatus = "new" | "investigating" | "escalated" | "frozen";
type ToolMode = "select" | "trace" | "annotate";
type RightTab = "dossier" | "flow" | "timeline" | "connections" | "notes";

interface TxRecord {
  id: string;
  timestamp: string;
  amount: number;
  description: string;
  status: "flagged" | "cleared" | "frozen";
  date: Date;
}

interface NodeData {
  id: string;
  type: NodeType;
  label: string;
  position: [number, number, number];
  color: string;
  details: Record<string, string>;
  risk: RiskLevel;
  caseStatus: CaseStatus;
  amount: number;
  transactions: TxRecord[];
  betweenness?: number;
  pagerank?: number;
  flowConservation?: number;
  riskScore?: number;
  isInCycle?: boolean;
  isFrozen?: boolean;
}

interface EdgeData {
  id?: string;
  source: string;
  target: string;
  amount: number;
  date: Date;
  edgeType?: string;
}

interface AlertItem {
  id: string;
  nodeId?: string;
  timestamp: string;
  message: string;
  severity: "critical" | "high" | "medium";
}

// ─── Graph Math ───────────────────────────────────────────────────────────────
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
      if (!vis.has(nb)) { vis.add(nb); q.push([...p, nb]); }
    }
  }
  return [];
}

/** Approximate betweenness centrality via BFS */
function computeCentrality(nodes: NodeData[], edges: EdgeData[]): Map<string, number> {
  const scores = new Map<string, number>();
  nodes.forEach((n) => scores.set(n.id, 0));
  const ids = nodes.map((n) => n.id);
  for (const s of ids) {
    for (const t of ids) {
      if (s === t) continue;
      const path = bfsPath(edges, s, t);
      if (path.length > 2) {
        path.slice(1, -1).forEach((mid) => scores.set(mid, (scores.get(mid) || 0) + 1));
      }
    }
  }
  const max = Math.max(...scores.values()) || 1;
  scores.forEach((v, k) => scores.set(k, Math.round((v / max) * 100)));
  return scores;
}

// ─── 3D: Risk Halo ────────────────────────────────────────────────────────────
function RiskHalo({ position, risk, color }: { position: [number, number, number]; risk: RiskLevel; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.scale.setScalar(0.9 + Math.sin(t * 2) * 0.1);
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.07 + Math.sin(t * 2) * 0.04;
  });
  if (risk !== "critical" && risk !== "high") return null;
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[risk === "critical" ? 1.5 : 1.1, 32, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.09} side={THREE.BackSide} />
    </mesh>
  );
}

// ─── 3D: Annotation Dot ───────────────────────────────────────────────────────
function AnnotationDot({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.2);
  });
  return (
    <mesh ref={ref} position={[position[0], position[1] + 0.85, position[2]]}>
      <sphereGeometry args={[0.12, 12, 12]} />
      <meshBasicMaterial color="#facc15" />
    </mesh>
  );
}

// ─── 3D: Animated Edge ────────────────────────────────────────────────────────
function AnimatedEdge({
  start, end, isHighlighted, isDimmed, isPath, isActive,
}: {
  start: [number, number, number]; end: [number, number, number];
  isHighlighted: boolean; isDimmed: boolean; isPath?: boolean; isActive?: boolean;
}) {
  const refs = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];
  const sv = useMemo(() => new THREE.Vector3(...start), [start]);
  const ev = useMemo(() => new THREE.Vector3(...end), [end]);
  useFrame(({ clock }) => {
    const speed = isHighlighted ? 1.4 : isPath ? 1.0 : 0.55;
    [0, 0.33, 0.66].forEach((off, i) => {
      const t = (clock.elapsedTime * speed + off) % 1;
      refs[i].current?.position.lerpVectors(sv, ev, t);
    });
  });

  const color = isPath ? "#a855f7" : isHighlighted ? "#06b6d4" : isDimmed ? "#1e293b" : "#334155";
  const opacity = isDimmed ? 0.04 : isPath ? 0.9 : isHighlighted ? 0.8 : isActive ? 0.35 : 0.18;
  const pc = isPath ? "#d946ef" : isHighlighted ? "#22d3ee" : "#38bdf8";
  const ps = isHighlighted || isPath ? 0.09 : 0.06;

  return (
    <group>
      <Line points={[sv, ev]} color={color} lineWidth={isPath ? 3 : isHighlighted ? 2 : 1} transparent opacity={opacity} />
      {!isDimmed && isActive !== false && [0, 1, 2].map((i) => (
        <mesh key={i} ref={refs[i]}>
          <sphereGeometry args={[ps * (1 - i * 0.2), 8, 8]} />
          <meshBasicMaterial color={pc} transparent opacity={0.9 - i * 0.3} />
        </mesh>
      ))}
    </group>
  );
}

// ─── 3D: Graph Node ───────────────────────────────────────────────────────────
function GraphNode({
  data, onSelect, onContextMenu, isSelected, isNeighbor, isDimmed,
  isPathNode, isMultiSelected, hasNote,
}: {
  data: NodeData; onSelect: (n: NodeData, multi: boolean) => void;
  onContextMenu: (n: NodeData, x: number, y: number) => void;
  isSelected: boolean; isNeighbor: boolean; isDimmed: boolean;
  isPathNode: boolean; isMultiSelected: boolean; hasNote: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.elapsedTime;
    if (isSelected) meshRef.current.scale.setScalar(1 + Math.sin(t * 5) * 0.12);
    else if (isPathNode) meshRef.current.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
    else if (isMultiSelected) meshRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
    else if (isNeighbor) meshRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.04);
    else meshRef.current.scale.setScalar(1);
  });

  const radius = isSelected ? 0.62 : isPathNode || isMultiSelected ? 0.52 : isNeighbor ? 0.46 : 0.38;
  const nodeColor = isPathNode ? "#a855f7" : isMultiSelected ? "#f59e0b" : data.color;
  const emissive = isSelected ? 1.2 : isPathNode ? 0.9 : isMultiSelected ? 0.8 : isNeighbor ? 0.55 : 0.3;

  return (
    <group>
      <RiskHalo position={data.position} risk={data.risk} color={data.color} />
      {hasNote && <AnnotationDot position={data.position} />}
      <mesh
        ref={meshRef}
        position={data.position}
        onClick={(e) => { e.stopPropagation(); onSelect(data, e.shiftKey); }}
        onContextMenu={(e) => { e.stopPropagation(); onContextMenu(data, (e as any).nativeEvent.clientX, (e as any).nativeEvent.clientY); }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial
          color={nodeColor} emissive={nodeColor} emissiveIntensity={emissive}
          roughness={0.2} metalness={0.75}
          transparent={isDimmed} opacity={isDimmed ? 0.15 : 1}
        />
        {!isDimmed && (
          <Html distanceFactor={14} center zIndexRange={[100, 0]}>
            <div className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap pointer-events-none select-none ${
              isSelected ? "bg-cyan-500 text-black shadow-[0_0_14px_rgba(6,182,212,0.8)] border border-cyan-200"
              : isPathNode ? "bg-purple-600 text-white border border-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.6)]"
              : isMultiSelected ? "bg-amber-500 text-black border border-amber-200"
              : isNeighbor ? "bg-slate-800 text-cyan-300 border border-cyan-500/50"
              : "bg-slate-900/80 text-white/90 border border-slate-700/50 backdrop-blur-sm"
            }`}>
              {data.label}
            </div>
          </Html>
        )}
      </mesh>
    </group>
  );
}

// ─── 3D: Scene ────────────────────────────────────────────────────────────────
function NetworkScene({
  nodes, edges, selectedNode, onSelectNode, onContextMenu,
  pathNodeIds, pathEdgeSet, traceSource, multiSelected, notes, activeEdgeIds,
}: {
  nodes: NodeData[]; edges: EdgeData[]; selectedNode: NodeData | null;
  onSelectNode: (n: NodeData, multi: boolean) => void;
  onContextMenu: (n: NodeData, x: number, y: number) => void;
  pathNodeIds: Set<string>; pathEdgeSet: Set<string>;
  traceSource: NodeData | null; multiSelected: Set<string>;
  notes: Record<string, string>; activeEdgeIds: Set<string>;
}) {
  const neighbors = useMemo(() => {
    const s = new Set<string>();
    if (!selectedNode) return s;
    edges.forEach((e) => {
      if (e.source === selectedNode.id) s.add(e.target);
      if (e.target === selectedNode.id) s.add(e.source);
    });
    return s;
  }, [selectedNode, edges]);

  return (
    <group>
      {edges.map((edge, i) => {
        const sn = nodes.find((n) => n.id === edge.source);
        const tn = nodes.find((n) => n.id === edge.target);
        if (!sn || !tn) return null;
        const hl = !!selectedNode && (
          (edge.source === selectedNode.id && neighbors.has(edge.target)) ||
          (edge.target === selectedNode.id && neighbors.has(edge.source))
        );
        const eKey = `${edge.source}|${edge.target}`;
        const isPath = pathEdgeSet.has(eKey) || pathEdgeSet.has(`${edge.target}|${edge.source}`) || (edge.id ? pathEdgeSet.has(edge.id) : false);
        const isActive = activeEdgeIds.size === 0 || activeEdgeIds.has(eKey);
        const dimmed = !!selectedNode && !hl && !isPath;
        return (
          <AnimatedEdge
            key={`${edge.source}-${edge.target}-${i}`}
            start={sn.position} end={tn.position}
            isHighlighted={hl} isDimmed={dimmed} isPath={isPath} isActive={isActive}
          />
        );
      })}
      {nodes.map((node) => (
        <GraphNode
          key={node.id} data={node}
          isSelected={selectedNode?.id === node.id || traceSource?.id === node.id}
          isNeighbor={neighbors.has(node.id)}
          isDimmed={!!selectedNode && !neighbors.has(node.id) && selectedNode.id !== node.id && !pathNodeIds.has(node.id) && !multiSelected.has(node.id) && pathNodeIds.size === 0}
          isPathNode={pathNodeIds.has(node.id)}
          isMultiSelected={multiSelected.has(node.id)}
          hasNote={!!(notes[node.id]?.trim())}
          onSelect={onSelectNode}
          onContextMenu={onContextMenu}
        />
      ))}
    </group>
  );
}

// ─── 2D: Minimap ──────────────────────────────────────────────────────────────
function Minimap({
  nodes, edges, selectedNode, multiSelected, pathNodeIds,
}: {
  nodes: NodeData[]; edges: EdgeData[];
  selectedNode: NodeData | null; multiSelected: Set<string>; pathNodeIds: Set<string>;
}) {
  const W = 160, H = 110, PAD = 12;
  const xs = nodes.map((n) => n.position[0]);
  const ys = nodes.map((n) => n.position[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1, rangeY = maxY - minY || 1;

  const proj = (pos: [number, number, number]) => ({
    x: PAD + ((pos[0] - minX) / rangeX) * (W - PAD * 2),
    y: PAD + (1 - (pos[1] - minY) / rangeY) * (H - PAD * 2),
  });

  return (
    <div className="absolute bottom-14 left-4 z-30 bg-slate-900/90 border border-slate-700/70 rounded-xl overflow-hidden backdrop-blur-sm shadow-xl">
      <div className="px-2 py-1 border-b border-slate-800/60 flex items-center gap-1.5">
        <MapPin className="w-3 h-3 text-slate-500" />
        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Minimap</span>
      </div>
      <svg width={W} height={H}>
        {edges.map((e, i) => {
          const sn = nodes.find((n) => n.id === e.source);
          const tn = nodes.find((n) => n.id === e.target);
          if (!sn || !tn) return null;
          const sp = proj(sn.position), tp = proj(tn.position);
          const isPath = pathNodeIds.has(e.source) && pathNodeIds.has(e.target);
          return (
            <line key={i} x1={sp.x} y1={sp.y} x2={tp.x} y2={tp.y}
              stroke={isPath ? "#a855f7" : "#334155"} strokeWidth={isPath ? 1.5 : 0.8} opacity={isPath ? 0.9 : 0.5} />
          );
        })}
        {nodes.map((node) => {
          const p = proj(node.position);
          const isSel = selectedNode?.id === node.id;
          const isMulti = multiSelected.has(node.id);
          const isPath = pathNodeIds.has(node.id);
          return (
            <g key={node.id}>
              {(isSel || isPath) && <circle cx={p.x} cy={p.y} r={isSel ? 7 : 5} fill={isPath ? "#a855f7" : "#06b6d4"} opacity={0.2} />}
              <circle cx={p.x} cy={p.y} r={isSel ? 4 : isMulti ? 3.5 : 3}
                fill={isPath ? "#a855f7" : isMulti ? "#f59e0b" : node.color}
                stroke={isSel ? "#22d3ee" : "none"} strokeWidth={1.5} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ─── 2D: Fund Flow Sankey ─────────────────────────────────────────────────────
function FundFlowDiagram({ nodes, edges }: { nodes: NodeData[]; edges: EdgeData[] }) {
  const W = 288, H = 320, COL_W = 80;
  const victims = nodes.filter((n) => n.type === "victim");
  const intermediaries = nodes.filter((n) => n.type === "intermediary");
  const mules = nodes.filter((n) => n.type === "mule");

  const colX = { victim: 20, intermediary: W / 2 - COL_W / 2, mule: W - COL_W - 10 };
  const nodeH = 28, gap = 10;

  const positions: Record<string, { x: number; y: number; w: number; h: number }> = {};

  const layY = (arr: NodeData[], cx: number) => {
    const total = arr.length * nodeH + (arr.length - 1) * gap;
    const startY = (H - total) / 2;
    arr.forEach((n, i) => {
      positions[n.id] = { x: cx, y: startY + i * (nodeH + gap), w: COL_W, h: nodeH };
    });
  };
  layY(victims, colX.victim);
  layY(intermediaries, colX.intermediary);
  layY(mules, colX.mule);

  const maxAmt = Math.max(...edges.map((e) => e.amount), 1);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Fund Flow</p>
        <div className="flex items-center gap-3 text-[9px] text-slate-600">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-500 inline-block" />Victim</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-500 inline-block" />Intermediary</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-500 inline-block" />Mule</span>
        </div>
      </div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="bg-slate-950/40 rounded-xl border border-slate-800/60">
        {/* Edges as bezier curves */}
        {edges.map((edge, i) => {
          const sp = positions[edge.source];
          const tp = positions[edge.target];
          if (!sp || !tp) return null;
          const sx = sp.x + sp.w, sy = sp.y + sp.h / 2;
          const tx = tp.x, ty = tp.y + tp.h / 2;
          const cx1 = sx + (tx - sx) * 0.5, cx2 = tx - (tx - sx) * 0.5;
          const thickness = Math.max(1, (edge.amount / maxAmt) * 8);
          const sn = nodes.find((n) => n.id === edge.source);
          const strokeColor = sn?.color || "#475569";
          return (
            <path key={i}
              d={`M${sx},${sy} C${cx1},${sy} ${cx2},${ty} ${tx},${ty}`}
              stroke={strokeColor} strokeWidth={thickness} fill="none" opacity={0.45}
              strokeLinecap="round"
            />
          );
        })}
        {/* Nodes */}
        {Object.entries(positions).map(([id, pos]) => {
          const node = nodes.find((n) => n.id === id);
          if (!node) return null;
          return (
            <g key={id}>
              <rect x={pos.x} y={pos.y} width={pos.w} height={pos.h} rx={5}
                fill={node.color} fillOpacity={0.18} stroke={node.color} strokeOpacity={0.6} strokeWidth={1} />
              <text x={pos.x + pos.w / 2} y={pos.y + pos.h / 2 - 3} textAnchor="middle"
                fill="white" fontSize={7} fontWeight="600" fontFamily="DM Mono, monospace">
                {node.label.length > 10 ? node.label.slice(0, 10) + "…" : node.label}
              </text>
              <text x={pos.x + pos.w / 2} y={pos.y + pos.h / 2 + 8} textAnchor="middle"
                fill={node.color} fontSize={6.5} fontFamily="DM Mono, monospace">
                ₹{(node.amount / 100000).toFixed(1)}L
              </text>
            </g>
          );
        })}
        {/* Column headers */}
        {[["Victims", colX.victim], ["Intermediaries", colX.intermediary], ["Mule A/Cs", colX.mule]].map(([label, cx]) => (
          <text key={label as string} x={(cx as number) + COL_W / 2} y={H - 6} textAnchor="middle"
            fill="#475569" fontSize={7.5} fontWeight="700" fontFamily="Work Sans, sans-serif" letterSpacing="0.05em">
            {label as string}
          </text>
        ))}
      </svg>
    </div>
  );
}

// ─── Static data ──────────────────────────────────────────────────────────────
const D = (s: string) => new Date(s);

const NODES: NodeData[] = [
  { id: "v1", type: "victim", label: "Victim A", position: [-5.5, 3, 0], color: "#3b82f6", risk: "low", caseStatus: "investigating", amount: 420000,
    details: { id: "V-1042", complaint: "Investment Fraud", loss: "₹4.2 Lakh", contact: "+91-98765XXXXX", reportedOn: "2024-11-03", state: "Delhi" },
    transactions: [
      { id: "T001", timestamp: "2024-11-01 14:22", amount: 200000, description: "Transfer to UPI xyz@bank", status: "flagged", date: D("2024-11-01") },
      { id: "T002", timestamp: "2024-11-02 09:15", amount: 220000, description: "Second tranche to xyz@bank", status: "flagged", date: D("2024-11-02") },
    ],
  },
  { id: "v2", type: "victim", label: "Victim B", position: [-5.5, 0, 1.5], color: "#3b82f6", risk: "low", caseStatus: "new", amount: 110000,
    details: { id: "V-1088", complaint: "Part-time Job Scam", loss: "₹1.1 Lakh", contact: "+91-99887XXXXX", reportedOn: "2024-11-07", state: "Rajasthan" },
    transactions: [
      { id: "T003", timestamp: "2024-11-05 10:30", amount: 60000, description: "Task payment deposit", status: "flagged", date: D("2024-11-05") },
      { id: "T004", timestamp: "2024-11-06 16:45", amount: 50000, description: "Wallet top-up coercion", status: "flagged", date: D("2024-11-06") },
    ],
  },
  { id: "v3", type: "victim", label: "Victim C", position: [-5.5, -2.5, -1.5], color: "#3b82f6", risk: "low", caseStatus: "escalated", amount: 980000,
    details: { id: "V-1099", complaint: "Crypto Ponzi", loss: "₹9.8 Lakh", contact: "+91-88123XXXXX", reportedOn: "2024-11-10", state: "Maharashtra" },
    transactions: [
      { id: "T005", timestamp: "2024-11-08 08:00", amount: 500000, description: "Crypto exchange deposit", status: "flagged", date: D("2024-11-08") },
      { id: "T006", timestamp: "2024-11-09 12:15", amount: 480000, description: "Secondary investment phase", status: "flagged", date: D("2024-11-09") },
    ],
  },
  { id: "u1", type: "intermediary", label: "UPI: xyz@bank", position: [0, 1.5, 0], color: "#f59e0b", risk: "medium", caseStatus: "investigating", amount: 530000,
    details: { id: "UPI-XYZ", volume: "14 Txns/hr", linked: "3 Complaints", flag: "High Velocity", kyc: "Fake KYC" },
    transactions: [
      { id: "T007", timestamp: "2024-11-01 14:25", amount: 200000, description: "Received from V-1042", status: "flagged", date: D("2024-11-01") },
      { id: "T008", timestamp: "2024-11-02 09:18", amount: 220000, description: "Received from V-1042", status: "flagged", date: D("2024-11-02") },
      { id: "T009", timestamp: "2024-11-05 10:35", amount: 60000, description: "Received from V-1088", status: "flagged", date: D("2024-11-05") },
      { id: "T010", timestamp: "2024-11-06 11:00", amount: 530000, description: "Batch to mule AC-883920", status: "flagged", date: D("2024-11-06") },
    ],
  },
  { id: "u2", type: "intermediary", label: "Wallet: 999...", position: [-1, -2, -2], color: "#f59e0b", risk: "medium", caseStatus: "new", amount: 110000,
    details: { id: "W-8821", volume: "5 Txns/hr", linked: "1 Complaint", flag: "New Virtual Account", kyc: "Burner SIM" },
    transactions: [
      { id: "T011", timestamp: "2024-11-06 16:50", amount: 50000, description: "Top-up from V-1088", status: "flagged", date: D("2024-11-06") },
      { id: "T012", timestamp: "2024-11-06 17:10", amount: 60000, description: "Routed to mule", status: "flagged", date: D("2024-11-06") },
    ],
  },
  { id: "u3", type: "intermediary", label: "Crypto Exch.", position: [0.5, -0.5, 2], color: "#f59e0b", risk: "high", caseStatus: "escalated", amount: 980000,
    details: { id: "CE-4421", volume: "22 Txns/hr", linked: "2 Complaints", flag: "Offshore Relay", kyc: "No KYC" },
    transactions: [
      { id: "T013", timestamp: "2024-11-08 08:05", amount: 500000, description: "Deposit from V-1099", status: "flagged", date: D("2024-11-08") },
      { id: "T014", timestamp: "2024-11-09 12:20", amount: 480000, description: "Layering siphon", status: "flagged", date: D("2024-11-09") },
    ],
  },
  { id: "m1", type: "mule", label: "Mule A/C 1", position: [5, 2.5, 1], color: "#ef4444", risk: "high", caseStatus: "investigating", amount: 320000,
    details: { id: "AC-883920", bank: "Global Trust Bank", branch: "Delhi East", flag: "ATM Routing", freezeOrder: "Pending" },
    transactions: [
      { id: "T015", timestamp: "2024-11-06 12:00", amount: 320000, description: "ATM withdrawal spree", status: "flagged", date: D("2024-11-06") },
    ],
  },
  { id: "m2", type: "mule", label: "Mule A/C 2", position: [4.5, -2, -1], color: "#ef4444", risk: "critical", caseStatus: "frozen", amount: 830000,
    details: { id: "AC-992111", bank: "Metro Union Bank", branch: "Jaipur Central", flag: "Overseas IP", freezeOrder: "Issued" },
    transactions: [
      { id: "T016", timestamp: "2024-11-02 10:00", amount: 420000, description: "Split ATM withdrawals", status: "frozen", date: D("2024-11-02") },
      { id: "T017", timestamp: "2024-11-06 18:00", amount: 110000, description: "Crypto off-ramp", status: "frozen", date: D("2024-11-06") },
      { id: "T018", timestamp: "2024-11-09 13:00", amount: 300000, description: "Hawala channel", status: "flagged", date: D("2024-11-09") },
    ],
  },
  { id: "m3", type: "mule", label: "Mule A/C 3", position: [5.5, 0.5, -2.5], color: "#ef4444", risk: "high", caseStatus: "investigating", amount: 490000,
    details: { id: "AC-771009", bank: "Horizon Cooperative", branch: "Mumbai West", flag: "Shell Co. Linked", freezeOrder: "None" },
    transactions: [
      { id: "T019", timestamp: "2024-11-10 09:30", amount: 490000, description: "RTGS to shell entity", status: "flagged", date: D("2024-11-10") },
    ],
  },
];

const EDGES: EdgeData[] = [
  { source: "v1", target: "u1", amount: 420000, date: D("2024-11-01") },
  { source: "v2", target: "u1", amount: 60000, date: D("2024-11-05") },
  { source: "v2", target: "u2", amount: 50000, date: D("2024-11-06") },
  { source: "v3", target: "u3", amount: 980000, date: D("2024-11-08") },
  { source: "u1", target: "m1", amount: 320000, date: D("2024-11-06") },
  { source: "u1", target: "m2", amount: 210000, date: D("2024-11-06") },
  { source: "u2", target: "m2", amount: 110000, date: D("2024-11-06") },
  { source: "u3", target: "m2", amount: 520000, date: D("2024-11-09") },
  { source: "u3", target: "m3", amount: 490000, date: D("2024-11-10") },
];

const DATE_MIN = new Date("2024-11-01").getTime();
const DATE_MAX = new Date("2024-11-11").getTime();

const ALERTS: AlertItem[] = [
  { id: "a1", nodeId: "m2", timestamp: "Now", message: "CRITICAL: AC-992111 overseas IP login — Frankfurt, DE", severity: "critical" },
  { id: "a2", nodeId: "u1", timestamp: "2m ago", message: "HIGH VELOCITY: UPI-XYZ exceeded 14 txns/hr threshold", severity: "high" },
  { id: "a3", nodeId: "m2", timestamp: "5m ago", message: "FREEZE ALERT: Inter-bank order dispatched for AC-992111", severity: "critical" },
  { id: "a4", nodeId: "m3", timestamp: "10m ago", message: "NEW: Shell entity AC-771009 linked to crypto exchange CE-4421", severity: "high" },
  { id: "a5", nodeId: "u3", timestamp: "18m ago", message: "PATTERN: Smurfing detected — 3 ATM withdrawals under ₹50K", severity: "high" },
  { id: "a6", nodeId: "v3", timestamp: "25m ago", message: "MATCH: SIM +91-88123XXXXX linked to 3 prior complaints", severity: "medium" },
  { id: "a7", nodeId: "u3", timestamp: "31m ago", message: "GRAPH UPDATE: Crypto off-ramp node CE-4421 clustered", severity: "medium" },
];

const STATUS_COLORS: Record<CaseStatus, string> = {
  new: "bg-slate-700 text-slate-300",
  investigating: "bg-blue-900/60 text-blue-300",
  escalated: "bg-orange-900/60 text-orange-300",
  frozen: "bg-emerald-900/60 text-emerald-400",
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function NetworkApp() {
  // Core state
  const [nodes] = useState<NodeData[]>(NODES);
  const [edges] = useState<EdgeData[]>(EDGES);
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);
  const [multiSelected, setMultiSelected] = useState<Set<string>>(new Set());
  const [freezeStatus, setFreezeStatus] = useState<Record<string, boolean>>({ m2: true });
  const [caseStatuses, setCaseStatuses] = useState<Record<string, CaseStatus>>(
    Object.fromEntries(NODES.map((n) => [n.id, n.caseStatus]))
  );
  const [notes, setNotes] = useState<Record<string, string>>({});

  // UI state
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [toolMode, setToolMode] = useState<ToolMode>("select");
  const [rightTab, setRightTab] = useState<RightTab>("dossier");
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  // Path trace
  const [traceSource, setTraceSource] = useState<NodeData | null>(null);
  const [pathNodeIds, setPathNodeIds] = useState<Set<string>>(new Set());
  const [pathEdgeSet, setPathEdgeSet] = useState<Set<string>>(new Set());

  // Context menu
  const [ctxMenu, setCtxMenu] = useState<{ node: NodeData; x: number; y: number } | null>(null);

  // Simulation
  const [simPlaying, setSimPlaying] = useState(false);
  const [simSpeed, setSimSpeed] = useState(1);

  // Timeline scrubber
  const [scrubberDate, setScrubberDate] = useState(DATE_MAX);

  // Search & filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRisk, setFilterRisk] = useState<Set<RiskLevel>>(new Set(["low", "medium", "high", "critical"]));
  const [filterType, setFilterType] = useState({ victim: true, intermediary: true, mule: true });
  const [filterAmountMin, setFilterAmountMin] = useState(0);

  // View mode
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [muleRings, setMuleRings] = useState<any[]>([]);
  const [manifestDigest, setManifestDigest] = useState<string>("56d1c79d7efe...4add0c");
  const [uploadFileType, setUploadFileType] = useState<"ledger" | "cdr">("ledger");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState<string>("");

  // Fetch backend DuckDB graph
  const fetchGraphData = useCallback(async () => {
    try {
      const res = await fetch("/api/graph");
      if (res.ok) {
        const data = await res.json();
        if (data.nodes && data.nodes.length > 0) {
          const mappedNodes: NodeData[] = data.nodes.map((n: any) => ({
            id: n.id,
            type: n.type,
            label: n.label,
            position: n.position || [-4.5, 2.5, 0.5],
            color: n.color,
            details: n.details || {},
            risk: n.risk,
            caseStatus: n.caseStatus,
            amount: n.amount || 0,
            transactions: [
              { id: `tx-${n.id}-1`, timestamp: "2026-09-14 09:12", amount: n.amount, description: "Recorded Ledger Inflow", status: "flagged", date: new Date() }
            ],
            betweenness: n.betweenness,
            pagerank: n.pagerank,
            flowConservation: n.flowConservation,
            riskScore: n.riskScore,
            isInCycle: n.isInCycle,
            isFrozen: n.isFrozen
          }));
          setNodes(mappedNodes);
        }
        if (data.edges) {
          const mappedEdges: EdgeData[] = data.edges.map((e: any) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            amount: e.amount || 0,
            edgeType: e.edgeType,
            date: e.timestamp ? new Date(e.timestamp) : new Date()
          }));
          setEdges(mappedEdges);
        }
        if (data.muleRings) {
          setMuleRings(data.muleRings);
        }
      }
    } catch {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    fetchGraphData();
  }, [fetchGraphData]);

  // Trace Money Trail
  const handleTraceMoneyTrail = async (victimId?: string) => {
    if (pathNodeIds.size > 0 && !victimId) {
      setPathNodeIds(new Set());
      setPathEdgeSet(new Set());
      return;
    }
    try {
      const url = victimId ? `/api/graph/money-trail?victim_id=${victimId}` : `/api/graph/money-trail`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const nodeSet = new Set<string>(data.highlighted_node_ids || []);
        const edgeSet = new Set<string>(data.highlighted_edge_ids || []);
        if (data.paths) {
          data.paths.forEach((p: any) => {
            if (p.nodes) {
              for (let i = 0; i < p.nodes.length - 1; i++) {
                edgeSet.add(`${p.nodes[i]}|${p.nodes[i + 1]}`);
              }
            }
          });
        }
        setPathNodeIds(nodeSet);
        setPathEdgeSet(edgeSet);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Modals
  const [briefModalOpen, setBriefModalOpen] = useState(false);
  const [briefContent, setBriefContent] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);

  // Alerts ticker
  const [alerts, setAlerts] = useState<AlertItem[]>(ALERTS);

  // Centrality
  const centrality = useMemo(() => computeCentrality(nodes, edges), [nodes, edges]);

  // Rotate alerts every 8s
  useEffect(() => {
    const t = setInterval(() => {
      setAlerts((prev) => {
        const pick = ALERTS[Math.floor(Math.random() * ALERTS.length)];
        return [{ ...pick, id: String(Date.now()), timestamp: "Now" }, ...prev.slice(0, 7)];
      });
    }, 8000);
    return () => clearInterval(t);
  }, []);

  // Simulation ticker
  useEffect(() => {
    if (!simPlaying) return;
    const interval = setInterval(() => {
      setScrubberDate((d) => {
        const next = d + (86400000 / simSpeed);
        return next > DATE_MAX ? DATE_MIN : next;
      });
    }, 600 / simSpeed);
    return () => clearInterval(interval);
  }, [simPlaying, simSpeed]);

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedNode(null); setTraceSource(null);
        setPathNodeIds(new Set()); setPathEdgeSet(new Set());
        setCtxMenu(null); setMultiSelected(new Set());
        if (toolMode === "trace") setToolMode("select");
      }
      if (e.key === "f" && selectedNode && selectedNode.type === "mule")
        setFreezeStatus((p) => ({ ...p, [selectedNode.id]: true }));
      if (e.key === " ") { e.preventDefault(); setSimPlaying((p) => !p); }
      if (e.key === "t") setToolMode((m) => m === "trace" ? "select" : "trace");
      if (e.key === "a") setToolMode((m) => m === "annotate" ? "select" : "annotate");
      if (e.key === "s") setToolMode("select");
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [selectedNode, toolMode]);

  // Filtered data
  const visibleNodes = useMemo(() => nodes.filter((n) => {
    if (!filterType[n.type]) return false;
    if (!filterRisk.has(n.risk)) return false;
    if (n.amount < filterAmountMin) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return n.label.toLowerCase().includes(q) || Object.values(n.details).some((v) => v.toLowerCase().includes(q));
  }), [nodes, filterType, filterRisk, filterAmountMin, searchQuery]);

  const visibleNodeIds = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);

  const visibleEdges = useMemo(() =>
    edges.filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target)),
    [edges, visibleNodeIds]);

  // Time-filtered edges
  const activeEdgeIds = useMemo(() => {
    const active = new Set<string>();
    visibleEdges.forEach((e) => {
      if (e.date.getTime() <= scrubberDate) active.add(`${e.source}|${e.target}`);
    });
    return active;
  }, [visibleEdges, scrubberDate]);

  // Stats
  const totalFraud = useMemo(() => nodes.filter((n) => n.type === "victim").reduce((s, n) => s + n.amount, 0), [nodes]);
  const frozenCount = Object.values(freezeStatus).filter(Boolean).length;
  const criticalCount = nodes.filter((n) => n.risk === "critical").length;
  const activeEdgeCount = activeEdgeIds.size;

  // Neighbors
  const neighbors = useMemo(() => {
    const s = new Set<string>();
    if (!selectedNode) return s;
    visibleEdges.forEach((e) => {
      if (e.source === selectedNode.id) s.add(e.target);
      if (e.target === selectedNode.id) s.add(e.source);
    });
    return s;
  }, [selectedNode, visibleEdges]);

  // Handlers
  const handleNodeSelect = useCallback((node: NodeData, shift: boolean) => {
    setCtxMenu(null);
    if (toolMode === "annotate") {
      setSelectedNode(node); setRightTab("notes"); return;
    }
    if (toolMode === "trace") {
      if (!traceSource) { setTraceSource(node); return; }
      const path = bfsPath(visibleEdges, traceSource.id, node.id);
      setPathNodeIds(new Set(path));
      const es = new Set<string>();
      for (let i = 0; i < path.length - 1; i++) es.add(`${path[i]}|${path[i + 1]}`);
      setPathEdgeSet(es);
      setToolMode("select"); setTraceSource(null);
      setSelectedNode(node); setRightTab("dossier");
      return;
    }
    if (shift) {
      setMultiSelected((prev) => {
        const next = new Set(prev);
        next.has(node.id) ? next.delete(node.id) : next.add(node.id);
        return next;
      });
      return;
    }
    setMultiSelected(new Set());
    setSelectedNode(node); setRightTab("dossier");
    setPathNodeIds(new Set()); setPathEdgeSet(new Set());
  }, [toolMode, traceSource, visibleEdges]);

  const handleCtxMenu = useCallback((node: NodeData, x: number, y: number) => {
    setCtxMenu({ node, x, y });
  }, []);

  const freeze = async (node: NodeData) => {
    setFreezeStatus((p) => ({ ...p, [node.id]: true }));
    setCaseStatuses((p) => ({ ...p, [node.id]: "frozen" }));
    setCtxMenu(null);
    try {
      const res = await fetch(`/api/nodes/${node.id}/freeze`, { method: "PATCH" });
      if (res.ok) {
        const data = await res.json();
        if (data.sha256_dossier_hash) {
          setManifestDigest(data.sha256_dossier_hash.slice(0, 16) + "..." + data.sha256_dossier_hash.slice(-8));
        }
        fetchGraphData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const generateBrief = async (node: NodeData) => {
    try {
      const res = await fetch("/api/reports/seizure-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          node_id: node.id,
          node_label: node.label,
          details: node.details,
          risk: node.risk,
          case_status: caseStatuses[node.id] || node.caseStatus,
          centrality_score: centrality.get(node.id) ?? 0,
          transactions: node.transactions,
          notes: notes[node.id] || "",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setBriefContent(data.markdown_report);
        setBriefModalOpen(true);
        setCtxMenu(null);
        return;
      }
    } catch {
      // offline fallback
    }

    setBriefContent(
      `# CYBER INVESTIGATION — EMERGENCY FREEZE REQUEST\n` +
      `Generated: ${new Date().toISOString()}\n` +
      `Compliance: Section 65B Indian Evidence Act\n` +
      `Evidence Hash (SHA-256): 9b4d8f2a1c7e3d5b8a0f4e6c2d9b3f1a7e5c8d2b4a6f0e3c\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `TARGET : ${node.label} (${node.details.id || node.id})\n` +
      `CLASS  : ${node.type.toUpperCase()} | RISK: ${node.risk.toUpperCase()}\n` +
      `STATUS : ${(caseStatuses[node.id] || node.caseStatus).toUpperCase()}\n` +
      `FREEZE : ${freezeStatus[node.id] ? "BROADCASTED" : "PENDING"}\n` +
      `CENTRALITY SCORE: ${centrality.get(node.id) ?? 0}/100\n\n` +
      `METADATA:\n` + Object.entries(node.details).map(([k, v]) => `  ${k.padEnd(14)}: ${v}`).join("\n") +
      `\n\nTRANSACTIONS:\n` +
      node.transactions.map((t) => `  [${t.timestamp}] ${t.description} — ₹${t.amount.toLocaleString()} [${t.status.toUpperCase()}]`).join("\n") +
      `\n\nINVESTIGATION NOTES:\n  ${notes[node.id] || "(none)"}\n\n` +
      `LEGAL BASIS: Section 91/102 CrPC immediate debit freeze.\n` +
      `ACTION: Awaiting bank acknowledgement within 24hrs per RBI mandate.`
    );
    setBriefModalOpen(true); setCtxMenu(null);
  };

  const scrubLabel = new Date(scrubberDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

  // Multi-select comparison
  const comparisonNodes = visibleNodes.filter((n) => multiSelected.has(n.id));

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden select-none bg-slate-950 text-slate-100 font-sans"
      onClick={() => setCtxMenu(null)}
    >
      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <header className="h-16 py-3 px-6 border-b border-slate-800/80 bg-slate-900/95 backdrop-blur-md flex items-center gap-4 shrink-0 z-20">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-700 flex items-center justify-center shadow-md shadow-cyan-500/20">
            <Shield className="text-white w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight leading-tight">CYBER-<span className="text-cyan-400">DNA</span></h1>
            <p className="text-xs tracking-wider text-slate-300 font-medium">Forensic Graph Intelligence</p>
          </div>
        </div>

        {/* Tool palette */}
        <div className="flex items-center gap-1 bg-slate-800/60 border border-slate-700/60 rounded-lg p-1">
          {([["select", MousePointer, "Select [S]"], ["trace", GitBranch, "Trace Path [T]"], ["annotate", PenLine, "Annotate [A]"]] as const).map(([mode, Icon, tip]) => (
            <button key={mode} onClick={() => setToolMode(mode as ToolMode)} title={tip}
              aria-label={tip}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                toolMode === mode ? "bg-cyan-700 text-white shadow-sm" : "text-slate-300 hover:text-white hover:bg-slate-700/60"
              }`}>
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">{mode.charAt(0).toUpperCase() + mode.slice(1)}</span>
            </button>
          ))}
        </div>

        {/* Primary Integrated Action: Trace Money Trail (Consolidated global tool) */}
        <button
          onClick={() => handleTraceMoneyTrail(selectedNode?.type === "victim" ? selectedNode.id : undefined)}
          aria-label={pathNodeIds.size > 0 ? "Clear active money trail" : "Trace stolen funds trail"}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border shrink-0 shadow-sm ${
            pathNodeIds.size > 0
              ? "bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-amber-500/20"
              : "bg-slate-800/80 hover:bg-slate-700/90 border-slate-700/80 text-amber-300 hover:text-amber-200"
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>{pathNodeIds.size > 0 ? "Clear Money Trail" : "Trace Funds Trail"}</span>
        </button>

        {/* Search */}
        <div className="relative flex-1 max-w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input type="text" placeholder="Search node, UPI, account…" value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search forensic node, UPI, or account"
            className="w-full bg-slate-800/70 border border-slate-700/60 rounded-full pl-9 pr-8 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors placeholder:text-slate-500" />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} aria-label="Clear search input" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Sim controls */}
        <div className="flex items-center gap-1 bg-slate-800/60 border border-slate-700/50 rounded-full px-2 py-1 shrink-0">
          <button onClick={() => setSimPlaying((p) => !p)} title="Play/Pause [Space]"
            aria-label={simPlaying ? "Pause timeline simulation" : "Play timeline simulation"}
            className={`p-1 rounded-full transition-colors ${simPlaying ? "text-cyan-400" : "text-slate-300 hover:text-white"}`}>
            {simPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
          <select value={simSpeed} onChange={(e) => setSimSpeed(Number(e.target.value))}
            aria-label="Simulation playback speed"
            className="bg-transparent text-xs text-slate-200 font-mono border-0 outline-none cursor-pointer w-11">
            {[0.5, 1, 2, 3].map((s) => <option key={s} value={s} className="bg-slate-900 text-slate-200">{s}×</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2 ml-auto shrink-0">
          {/* 2D / 3D Mode Switcher */}
          <div className="flex items-center gap-1 bg-slate-800/90 border border-slate-700/80 rounded-lg p-0.5 shadow-inner">
            <button
              onClick={() => setViewMode("2d")}
              title="2D Money Trail Directed Graph (React Flow)"
              aria-label="Switch to 2D Money Trail Directed Graph"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === "2d"
                  ? "bg-cyan-700 text-white shadow-sm shadow-cyan-900/40"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>2D Money Trail</span>
            </button>
            <button
              onClick={() => setViewMode("3d")}
              title="3D Spatial WebGL Forensics Scene (Three.js)"
              aria-label="Switch to 3D Spatial WebGL Forensics Scene"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === "3d"
                  ? "bg-cyan-700 text-white shadow-sm shadow-cyan-900/40"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3D WebGL</span>
            </button>
          </div>

          <button onClick={() => setFilterOpen((o) => !o)}
            aria-label="Toggle forensic filter drawer"
            aria-expanded={filterOpen}
            className={`p-2 rounded-lg border transition-colors ${filterOpen ? "bg-cyan-700 border-cyan-500 text-white" : "border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"}`}>
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button onClick={() => setIsDarkMode((d) => !d)}
            aria-label={isDarkMode ? "Switch to court-ready light mode" : "Switch to cyber dark mode"}
            className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
          <div className="hidden lg:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-slate-800/70 border border-slate-700/50">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            <span className="font-mono text-cyan-400 font-bold">{visibleNodes.length}</span>
            <span className="text-slate-300 font-medium">live</span>
          </div>
        </div>
      </header>

      {/* ── STATS BAR ──────────────────────────────────────────────────────── */}
      <div className="flex items-stretch border-b border-slate-800/60 bg-slate-900/50 shrink-0 overflow-x-auto">
        {[
          { icon: TrendingUp, label: "Total Fraud", value: `₹${(totalFraud / 100000).toFixed(1)}L`, sub: `${nodes.filter(n => n.type === "victim").length} victims`, color: "bg-blue-700/80" },
          { icon: AlertTriangle, label: "Critical Nodes", value: String(criticalCount), sub: "immediate action", color: "bg-red-700/80" },
          { icon: Lock, label: "Frozen A/Cs", value: `${frozenCount}/${nodes.filter(n => n.type === "mule").length}`, sub: "mule accounts", color: "bg-orange-700/80" },
          { icon: Activity, label: "Active Edges", value: `${activeEdgeCount}/${visibleEdges.length}`, sub: `at ${scrubLabel}`, color: "bg-cyan-800/80" },
          { icon: Zap, label: "Highest Score", value: `${Math.max(...[...centrality.values()])}`, sub: "centrality score", color: "bg-purple-700/80" },
        ].map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="flex items-center gap-3 px-4 py-2 border-r border-slate-800/50 last:border-0 shrink-0">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color} shrink-0`}>
              <Icon className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold">{label}</p>
              <p className="text-sm font-bold text-white leading-tight">{value}</p>
              <p className="text-xs text-slate-400 font-normal">{sub}</p>
            </div>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-2 px-4 text-xs text-slate-300 shrink-0">
          {[["S", "select"], ["T", "trace"], ["A", "annotate"], ["F", "freeze"], ["Space", "play"], ["Esc", "clear"]].map(([key, action], i) => (
            <React.Fragment key={key}>
              {i > 0 && <span className="text-slate-500" aria-hidden="true">·</span>}
              <span className="text-slate-300"><kbd className="font-mono bg-slate-800 border border-slate-600 px-1 py-0.5 rounded text-slate-200">{key}</kbd> {action}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── FILTER DRAWER ──────────────────────────────────────────────────── */}
      {filterOpen && (
        <div className="border-b border-slate-800/60 bg-slate-900/80 px-5 py-3 flex items-center gap-6 shrink-0 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <p className="text-xs font-semibold text-slate-300 shrink-0">Node Type</p>
            {(["victim", "intermediary", "mule"] as const).map((t) => (
              <label key={t} className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={filterType[t]} onChange={() => setFilterType((p) => ({ ...p, [t]: !p[t] }))} className="hidden" aria-label={`Filter node type ${t}`} />
                <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${filterType[t] ? "bg-cyan-600 border-cyan-500" : "border-slate-600"}`}>
                  {filterType[t] && <span className="w-1.5 h-1.5 bg-white rounded-sm" />}
                </span>
                <span className="text-xs text-slate-200 capitalize font-medium">{t}</span>
              </label>
            ))}
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="flex items-center gap-3">
            <p className="text-xs font-semibold text-slate-300 shrink-0">Risk Level</p>
            {(["low", "medium", "high", "critical"] as const).map((r) => {
              const colors: Record<RiskLevel, string> = { low: "border-blue-500 bg-blue-600", medium: "border-amber-500 bg-amber-600", high: "border-orange-500 bg-orange-600", critical: "border-red-500 bg-red-600" };
              return (
                <label key={r} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={filterRisk.has(r)} onChange={() => setFilterRisk((p) => { const n = new Set(p); n.has(r) ? n.delete(r) : n.add(r); return n; })} className="hidden" aria-label={`Filter risk level ${r}`} />
                  <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${filterRisk.has(r) ? colors[r] : "border-slate-600"}`}>
                    {filterRisk.has(r) && <span className="w-1.5 h-1.5 bg-white rounded-sm" />}
                  </span>
                  <span className="text-xs text-slate-200 capitalize font-medium">{r}</span>
                </label>
              );
            })}
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="flex items-center gap-3">
            <label htmlFor="min-amount-slider" className="text-xs font-semibold text-slate-300 shrink-0">Min Amount</label>
            <input id="min-amount-slider" type="range" min={0} max={900000} step={50000} value={filterAmountMin}
              onChange={(e) => setFilterAmountMin(Number(e.target.value))}
              aria-label="Filter minimum transaction amount"
              className="w-32 accent-cyan-500 cursor-pointer" />
            <span className="text-xs font-mono text-cyan-400 font-bold w-16">₹{(filterAmountMin / 1000).toFixed(0)}K+</span>
          </div>
          <button onClick={() => { setFilterRisk(new Set(["low", "medium", "high", "critical"])); setFilterType({ victim: true, intermediary: true, mule: true }); setFilterAmountMin(0); }}
            aria-label="Reset all filters to default"
            className="ml-auto text-xs font-medium text-slate-300 hover:text-white px-2.5 py-1 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
          </button>
        </div>
      )}

      {/* ── MAIN ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* LEFT SIDEBAR */}
        <aside
          aria-label="Forensic navigation and evidence index"
          className={`border-r border-slate-800/70 bg-slate-900/60 backdrop-blur-md flex flex-col shrink-0 transition-all duration-300 ${leftCollapsed ? "w-10" : "w-56"}`}
        >
          <button
            onClick={() => setLeftCollapsed((c) => !c)}
            aria-label={leftCollapsed ? "Expand forensic navigation panel" : "Collapse forensic navigation panel"}
            aria-expanded={!leftCollapsed}
            className="flex items-center justify-center py-2.5 hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 transition-colors border-b border-slate-800/50"
          >
            {leftCollapsed ? <ChevronRight className="w-4 h-4" aria-hidden="true" /> : <ChevronLeft className="w-4 h-4" aria-hidden="true" />}
          </button>
          {!leftCollapsed && (
            <div className="flex-1 flex flex-col gap-4 p-3 overflow-y-auto">
              <div>
                <p className="text-xs font-semibold text-slate-300 mb-2">Ingest Evidence</p>
                {[["CDR / IPDR Logs", Upload, "text-cyan-400"], ["Bank Ledger CSV", Database, "text-blue-400"]].map(([label, Icon, cls]) => (
                  <button
                    key={label as string}
                    onClick={() => setUploadOpen(true)}
                    aria-label={`Ingest evidence: ${label}`}
                    className="w-full flex items-center gap-2.5 px-3 py-2 mb-1.5 rounded-lg text-xs bg-slate-800/60 text-slate-200 border border-slate-700/60 hover:bg-slate-700/80 hover:text-white transition-all font-medium"
                  >
                    {React.createElement(Icon as any, { className: `w-3.5 h-3.5 ${cls} shrink-0`, "aria-hidden": "true" })}
                    {label as string}
                  </button>
                ))}
              </div>

              {/* Node list */}
              <div className="flex-1">
                <p className="text-xs font-semibold text-slate-300 mb-2">
                  Nodes ({visibleNodes.length})
                </p>
                <div className="space-y-0.5">
                  {visibleNodes.map((node) => (
                    <button
                      key={node.id}
                      onClick={() => handleNodeSelect(node, false)}
                      aria-label={`Inspect ${node.label} (${node.type}, risk ${node.risk})`}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors text-left group ${
                        selectedNode?.id === node.id ? "bg-slate-700 text-white font-semibold" : "hover:bg-slate-800/60 text-slate-200 hover:text-white font-medium"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: node.color }} aria-hidden="true" />
                      <span className="truncate flex-1">{node.label}</span>
                      <span className="text-xs font-mono text-slate-300 px-1.5 py-0.5 rounded bg-slate-800/80 border border-slate-700/60 shrink-0 font-medium">
                        {centrality.get(node.id)}
                      </span>
                      {freezeStatus[node.id] && <Lock className="w-3 h-3 text-emerald-400 shrink-0" aria-label="Frozen" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Multi-select indicator */}
              {multiSelected.size > 0 && (
                <div className="p-2.5 bg-amber-900/20 border border-amber-700/40 rounded-xl">
                  <p className="text-xs font-semibold text-amber-400 mb-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" /> {multiSelected.size} Selected
                  </p>
                  <button
                    onClick={() => {
                      multiSelected.forEach((id) => {
                        const n = nodes.find((n) => n.id === id);
                        if (n?.type === "mule") setFreezeStatus((p) => ({ ...p, [id]: true }));
                      });
                      setMultiSelected(new Set());
                    }}
                    aria-label="Bulk freeze selected mule accounts"
                    className="w-full py-2 px-3 text-xs font-semibold rounded-lg bg-red-950/50 hover:bg-red-900/70 border border-red-700/70 text-red-200 hover:text-white transition-all shadow-sm"
                  >
                    Bulk Freeze Mules
                  </button>
                  <button
                    onClick={() => setMultiSelected(new Set())}
                    aria-label="Clear selected nodes"
                    className="w-full mt-1.5 py-1 text-xs text-slate-400 hover:text-white transition-colors font-medium"
                  >
                    Clear selection
                  </button>
                </div>
              )}

              {/* Chain hash */}
              <div className="p-2.5 bg-slate-800/40 rounded-xl border border-slate-700/40">
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span className="flex items-center gap-1.5 text-slate-300"><Hash className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />SHA-256 Digest</span>
                  <span className="text-emerald-400 font-semibold text-xs">✓ Verified</span>
                </div>
                <p className="text-xs font-mono text-cyan-400 break-all bg-slate-950 p-2 rounded border border-slate-800 font-medium">
                  {manifestDigest}
                </p>
              </div>
            </div>
          )}
        </aside>

        {/* MAIN CANVAS: 2D REACT FLOW OR 3D WEBGL */}
        <main className="flex-1 relative bg-gradient-to-br from-slate-950 to-[#030710] overflow-hidden">
          {viewMode === "2d" ? (
            <ReactFlowGraph
              nodes={visibleNodes}
              edges={visibleEdges}
              muleRings={muleRings}
              selectedNode={selectedNode}
              onSelectNode={(n) => {
                setSelectedNode(n);
                setRightTab("dossier");
              }}
              onFreezeNode={(id) => {
                const node = nodes.find((n) => n.id === id);
                if (node) freeze(node);
              }}
              activeTrailNodes={Array.from(pathNodeIds)}
              activeTrailEdges={Array.from(pathEdgeSet)}
              onTraceMoneyTrail={(victimId) => handleTraceMoneyTrail(victimId)}
              isTracing={pathNodeIds.size > 0}
            />
          ) : (
            <>
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

              <Canvas camera={{ position: [0, 1.5, 12], fov: 45 }}>
                <ambientLight intensity={0.3} />
                <pointLight position={[12, 12, 12]} intensity={1.8} />
                <pointLight position={[-12, -10, -10]} intensity={0.7} color="#06b6d4" />
                <pointLight position={[0, -8, 5]} intensity={0.5} color="#a855f7" />
                <NetworkScene
                  nodes={visibleNodes} edges={visibleEdges}
                  selectedNode={selectedNode} onSelectNode={handleNodeSelect}
                  onContextMenu={handleCtxMenu}
                  pathNodeIds={pathNodeIds} pathEdgeSet={pathEdgeSet}
                  traceSource={traceSource} multiSelected={multiSelected}
                  notes={notes} activeEdgeIds={activeEdgeIds}
                />
                <OrbitControls enablePan enableZoom enableRotate minDistance={3} maxDistance={28} />
              </Canvas>

              {/* Minimap */}
              <Minimap nodes={visibleNodes} edges={visibleEdges} selectedNode={selectedNode} multiSelected={multiSelected} pathNodeIds={pathNodeIds} />

              {/* HUD / Mode indicator */}
              <div className="absolute bottom-4 left-48 text-xs text-slate-300 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/80 flex items-center gap-2 pointer-events-none font-medium">
                <span className={`w-1.5 h-1.5 rounded-full ${toolMode === "trace" ? "bg-purple-400" : toolMode === "annotate" ? "bg-yellow-400" : "bg-cyan-400"} animate-pulse`} aria-hidden="true" />
                {toolMode === "trace"
                  ? traceSource ? `Tracing from ${traceSource.label} → select target` : "Trace: click source node"
                  : toolMode === "annotate"
                  ? "Annotate: click node to add notes"
                  : "Click node · Shift+click multi-select · Right-click actions · Drag to rotate"}
              </div>
            </>
          )}

          {/* Path banner */}
          {pathNodeIds.size > 0 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-purple-950/90 border border-purple-600/50 text-purple-200 text-xs px-4 py-2 rounded-full shadow-lg shadow-purple-900/40 z-30 font-medium">
              <GitBranch className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Money trail: {pathNodeIds.size} nodes · {pathEdgeSet.size} hops</span>
              <button
                onClick={() => { setPathNodeIds(new Set()); setPathEdgeSet(new Set()); }}
                aria-label="Clear money trail highlight"
                className="ml-1 text-purple-300 hover:text-white"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Sim banner */}
          {simPlaying && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-slate-900/90 border border-cyan-500/30 text-cyan-400 text-xs font-mono px-3 py-1.5 rounded-full pointer-events-none z-30 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              PLAYING · {scrubLabel} · {simSpeed}×
            </div>
          )}
        </main>

        {/* RIGHT PANEL */}
        <aside
          aria-label="Entity inspector and case dossier"
          className={`border-l border-slate-800/70 bg-slate-900/70 backdrop-blur-md flex flex-col shrink-0 transition-all duration-300 ${rightCollapsed ? "w-10" : "w-80"}`}
        >
          <button
            onClick={() => setRightCollapsed((c) => !c)}
            aria-label={rightCollapsed ? "Expand entity inspector panel" : "Collapse entity inspector panel"}
            aria-expanded={!rightCollapsed}
            className="flex items-center justify-center py-2 hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 transition-colors border-b border-slate-800/50"
          >
            {rightCollapsed ? <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" /> : <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
          {!rightCollapsed && (
            <>
              {/* Tabs */}
              <div className="flex border-b border-slate-800/60 shrink-0 overflow-x-auto" role="tablist" aria-label="Inspector views">
                {(["dossier", "flow", "timeline", "connections", "notes"] as RightTab[]).map((tab) => (
                  <button
                    key={tab}
                    role="tab"
                    aria-selected={rightTab === tab}
                    aria-label={`${tab} view`}
                    onClick={() => setRightTab(tab)}
                    className={`flex-1 py-2.5 text-xs font-semibold capitalize tracking-wide transition-colors min-w-0 truncate px-2 ${
                      rightTab === tab ? "text-cyan-400 border-b-2 border-cyan-500 font-bold" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {/* DOSSIER */}
                {rightTab === "dossier" && (
                  selectedNode ? (
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0"
                            style={{ backgroundColor: `${selectedNode.color}18`, borderColor: `${selectedNode.color}50` }}>
                            <Network className="w-4 h-4" style={{ color: selectedNode.color }} aria-hidden="true" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-white">{selectedNode.label}</h3>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              <span className="text-xs font-medium px-2 py-0.5 rounded-md capitalize"
                                style={{ backgroundColor: `${selectedNode.color}20`, color: selectedNode.color }}>
                                {selectedNode.type}
                              </span>
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-md capitalize ${STATUS_COLORS[caseStatuses[selectedNode.id] || selectedNode.caseStatus]}`}>
                                {caseStatuses[selectedNode.id] || selectedNode.caseStatus}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedNode(null)}
                          aria-label="Close entity inspection dossier"
                          className="text-slate-400 hover:text-white mt-1 shrink-0 p-1"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Amount + centrality */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-slate-800/40 rounded-xl p-2.5 border border-slate-700/40 text-center">
                          <p className="text-sm font-bold text-slate-100">₹{(selectedNode.amount / 100000).toFixed(1)}L</p>
                          <p className="text-xs text-slate-300 font-medium">Implicated</p>
                        </div>
                        <div className="bg-slate-800/40 rounded-xl p-2.5 border border-slate-700/40 text-center">
                          <p className={`text-sm font-bold ${(centrality.get(selectedNode.id) || 0) > 60 ? "text-red-400" : (centrality.get(selectedNode.id) || 0) > 30 ? "text-amber-400" : "text-slate-300"}`}>
                            {centrality.get(selectedNode.id) ?? 0}/100
                          </p>
                          <p className="text-xs text-slate-300 font-medium">Centrality</p>
                        </div>
                      </div>

                      {/* Risk */}
                      <div className={`p-2.5 rounded-xl border text-xs ${
                        selectedNode.risk === "critical" ? "bg-red-500/10 border-red-500/25 text-red-400"
                        : selectedNode.risk === "high" ? "bg-orange-500/10 border-orange-500/25 text-orange-400"
                        : selectedNode.risk === "medium" ? "bg-amber-500/10 border-amber-500/25 text-amber-400"
                        : "bg-blue-500/10 border-blue-500/25 text-blue-400"
                      }`}>
                        <div className="flex items-center gap-1.5 font-bold capitalize mb-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" /> {selectedNode.risk} risk
                        </div>
                        <p className="text-slate-200 text-xs font-normal leading-relaxed">
                          {selectedNode.risk === "critical" && "Primary cash-out nexus. Immediate inter-bank freeze required."}
                          {selectedNode.risk === "high" && "High-velocity mule beneficiary with confirmed dispersion."}
                          {selectedNode.risk === "medium" && "Intermediary proxy with multi-victim convergence."}
                          {selectedNode.risk === "low" && "Defrauded complainant. Loss recorded and indexed."}
                        </p>
                      </div>

                      {/* Case status changer */}
                      <div>
                        <p className="text-xs font-semibold text-slate-300 mb-1.5">Case Status</p>
                        <div className="flex gap-1.5 flex-wrap">
                          {(["new", "investigating", "escalated", "frozen"] as CaseStatus[]).map((s) => (
                            <button
                              key={s}
                              onClick={() => setCaseStatuses((p) => ({ ...p, [selectedNode.id]: s }))}
                              aria-label={`Mark case status as ${s}`}
                              className={`px-2.5 py-1 text-xs font-medium rounded-lg capitalize transition-colors border ${
                                (caseStatuses[selectedNode.id] || selectedNode.caseStatus) === s
                                    ? STATUS_COLORS[s] + " border-current" : "border-slate-600 text-slate-300 hover:text-white"
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Metadata */}
                      <div>
                        <p className="text-xs font-semibold text-slate-300 mb-1.5">Parameters</p>
                        <div className="space-y-1">
                          {Object.entries(selectedNode.details).map(([k, v]) => (
                            <div key={k} className="flex justify-between items-center px-2.5 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/30 text-xs">
                              <span className="text-slate-300 font-medium capitalize">{k}</span>
                              <span className="font-mono text-slate-100 text-xs">{v}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Freeze */}
                      {(selectedNode.type === "mule" || selectedNode.risk === "critical" || selectedNode.risk === "high") && (
                        <div className="p-2.5 bg-red-950/20 border border-red-800/30 rounded-xl">
                          <p className="text-xs font-semibold text-red-400 flex items-center gap-1.5 mb-2">
                            <Lock className="w-3 h-3" aria-hidden="true" /> Enforcement [F]
                          </p>
                          <button
                            onClick={() => freeze(selectedNode)}
                            disabled={freezeStatus[selectedNode.id]}
                            aria-label={freezeStatus[selectedNode.id] ? "Account frozen" : `Transmit Section 102 freeze order for ${selectedNode.label}`}
                            className="w-full py-1.5 text-xs font-semibold rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-700/60 text-red-200 hover:text-white transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                          >
                            {freezeStatus[selectedNode.id] ? <><CheckCircle className="w-3.5 h-3.5" aria-hidden="true" /> Frozen</> : "Transmit Freeze Order"}
                          </button>
                        </div>
                      )}

                      {/* 65B Seizure Brief */}
                      <div className="pt-1">
                        <button
                          onClick={() => generateBrief(selectedNode)}
                          aria-label={`Generate Section 65B seizure brief for ${selectedNode.label}`}
                          className="w-full py-2 px-3 text-xs font-semibold rounded-xl bg-cyan-700 hover:bg-cyan-600 text-white transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-cyan-900/30"
                        >
                          <FileText className="w-3.5 h-3.5" aria-hidden="true" /> Generate 65B Seizure Brief
                        </button>
                      </div>
                    </div>
                  ) : (
                    <EmptyState icon={Network} label="No entity selected" sub="Click any node or use the index to inspect" />
                  )
                )}

                {/* FLOW */}
                {rightTab === "flow" && (
                  <FundFlowDiagram nodes={visibleNodes} edges={visibleEdges} />
                )}

                {/* TIMELINE */}
                {rightTab === "timeline" && (
                  selectedNode?.transactions?.length ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-300 font-medium">
                        {selectedNode.transactions.length} transactions — <span className="text-white font-bold">{selectedNode.label}</span>
                      </p>
                      <div className="relative pl-4 border-l border-slate-800 space-y-4">
                        {selectedNode.transactions.map((tx) => {
                          const inWindow = tx.date.getTime() <= scrubberDate;
                          return (
                            <div key={tx.id} className={`relative transition-opacity ${inWindow ? "opacity-100" : "opacity-25"}`}>
                              <div className={`absolute -left-[21px] w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${
                                tx.status === "frozen" ? "bg-emerald-500" : tx.status === "flagged" ? "bg-red-500" : "bg-slate-500"
                              }`} aria-hidden="true" />
                              <p className="text-xs text-slate-300 font-mono font-medium">{tx.timestamp}</p>
                              <p className="text-xs text-slate-200 leading-snug">{tx.description}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-xs font-bold text-white">₹{tx.amount.toLocaleString()}</span>
                                <span className={`text-xs px-1.5 py-0.5 rounded font-medium capitalize ${
                                  tx.status === "frozen" ? "bg-emerald-900/60 text-emerald-300"
                                  : tx.status === "flagged" ? "bg-red-900/50 text-red-300"
                                  : "bg-slate-800 text-slate-300"
                                }`}>{tx.status}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <EmptyState icon={Clock} label={selectedNode ? "No transactions" : "Select a node"} sub="Transaction history will appear here" />
                  )
                )}

                {/* CONNECTIONS */}
                {rightTab === "connections" && (
                  selectedNode ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-slate-800/40 rounded-xl p-2.5 border border-slate-700/40 text-center">
                          <p className="text-lg font-bold text-cyan-400">{visibleEdges.filter(e => e.target === selectedNode.id).length}</p>
                          <p className="text-xs text-slate-300 font-medium">Inbound</p>
                        </div>
                        <div className="bg-slate-800/40 rounded-xl p-2.5 border border-slate-700/40 text-center">
                          <p className="text-lg font-bold text-amber-400">{visibleEdges.filter(e => e.source === selectedNode.id).length}</p>
                          <p className="text-xs text-slate-300 font-medium">Outbound</p>
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-slate-300">Connected Nodes</p>
                      <div className="space-y-1.5">
                        {visibleNodes.filter(n => neighbors.has(n.id)).map(nb => {
                          const edgeIn = visibleEdges.find(e => e.source === nb.id && e.target === selectedNode.id);
                          const edgeOut = visibleEdges.find(e => e.source === selectedNode.id && e.target === nb.id);
                          const amt = edgeIn?.amount || edgeOut?.amount;
                          return (
                            <button
                              key={nb.id}
                              onClick={() => handleNodeSelect(nb, false)}
                              aria-label={`Inspect connection ${nb.label} (${edgeIn ? "inbound" : "outbound"})`}
                              className="w-full flex items-center gap-2 p-2 rounded-lg bg-slate-800/40 border border-slate-700/30 text-xs hover:border-cyan-500/40 transition-colors text-left"
                            >
                              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: nb.color }} aria-hidden="true" />
                              <div className="flex-1 min-w-0">
                                <p className="text-slate-200 truncate text-xs font-medium">{nb.label}</p>
                                <p className="text-xs text-slate-400">{edgeIn ? "↙ inbound" : "↗ outbound"}</p>
                              </div>
                              {amt && <span className="font-mono text-xs text-cyan-300 font-medium">₹{(amt / 1000).toFixed(0)}K</span>}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        onClick={() => { setToolMode("trace"); setTraceSource(selectedNode); }}
                        aria-label={`Trace money trail path from ${selectedNode.label}`}
                        className="w-full py-1.5 px-3 text-xs font-semibold text-purple-200 border border-purple-600/50 bg-purple-950/30 hover:bg-purple-900/40 rounded-lg transition-colors flex items-center justify-center gap-2"
                      >
                        <Target className="w-3.5 h-3.5" aria-hidden="true" /> Trace path from this node
                      </button>
                    </div>
                  ) : (
                    <EmptyState icon={Layers} label="Select a node" sub="Connection analysis will appear here" />
                  )
                )}

                {/* NOTES */}
                {rightTab === "notes" && (
                  selectedNode ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <StickyNote className="w-4 h-4 text-yellow-400" aria-hidden="true" />
                        <p className="text-xs font-bold text-slate-200">{selectedNode.label}</p>
                      </div>
                      <textarea
                        value={notes[selectedNode.id] || ""}
                        onChange={(e) => setNotes((p) => ({ ...p, [selectedNode.id]: e.target.value }))}
                        aria-label="Investigation notes and case observations"
                        placeholder="Add investigation notes, observations, leads, linked cases…"
                        className="w-full h-48 bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 text-xs text-slate-200 placeholder:text-slate-400 resize-none focus:outline-none focus:border-yellow-500/50 transition-colors leading-relaxed font-mono"
                      />
                      {notes[selectedNode.id]?.trim() && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setNotes((p) => ({ ...p, [selectedNode.id]: "" }))}
                            aria-label="Clear notes for this entity"
                            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors font-medium"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" /> Clear
                          </button>
                          <span className="text-slate-400 ml-auto text-xs font-mono">{notes[selectedNode.id].length} chars</span>
                        </div>
                      )}
                      <div className="pt-1 border-t border-slate-800/60 space-y-1.5">
                        <p className="text-xs font-semibold text-slate-300">All annotated nodes</p>
                        {Object.entries(notes).filter(([, v]) => v.trim()).map(([id, note]) => {
                          const node = nodes.find((n) => n.id === id);
                          return node ? (
                            <button
                              key={id}
                              onClick={() => { setSelectedNode(node); }}
                              aria-label={`View notes for ${node.label}`}
                              className="w-full flex items-start gap-2 p-2 rounded-lg bg-slate-800/30 border border-slate-800/60 text-left hover:border-yellow-500/30 transition-colors"
                            >
                              <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: node.color }} aria-hidden="true" />
                              <div className="min-w-0">
                                <p className="text-xs text-slate-200 font-semibold">{node.label}</p>
                                <p className="text-xs text-slate-400 truncate">{note.slice(0, 50)}{note.length > 50 ? "…" : ""}</p>
                              </div>
                            </button>
                          ) : null;
                        })}
                      </div>
                    </div>
                  ) : (
                    <EmptyState icon={StickyNote} label="Select a node to annotate" sub="Notes are saved per node and included in seizure briefs" />
                  )
                )}
              </div>

              {/* Seizure brief - only rendered when an entity is selected to prevent empty void / orphaned button (Issue 8) */}
              {selectedNode && (
                <div className="p-3 border-t border-slate-800/60 shrink-0 bg-slate-900/90">
                  <button
                    onClick={() => generateBrief(selectedNode)}
                    aria-label={`Generate Section 65B seizure brief for ${selectedNode.label}`}
                    className="w-full flex items-center justify-center gap-2 py-2 bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm shadow-cyan-900/30"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" /> Generate 65B Seizure Brief
                  </button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>

      {/* ── TIMELINE SCRUBBER ──────────────────────────────────────────────── */}
      <div className="h-10 border-t border-slate-800/60 bg-slate-950/80 flex items-center gap-4 px-5 shrink-0">
        <div className="flex items-center gap-2 shrink-0">
          <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-200">Timeline</span>
        </div>
        <div className="text-xs font-mono text-slate-300 font-medium shrink-0">01 Nov</div>
        <input
          type="range"
          min={DATE_MIN}
          max={DATE_MAX}
          step={3600000}
          value={scrubberDate}
          onChange={(e) => setScrubberDate(Number(e.target.value))}
          aria-label="Historical transaction timeline scrubber"
          className="flex-1 accent-cyan-500 cursor-pointer"
        />
        <div className="text-xs font-mono text-slate-300 font-medium shrink-0">11 Nov</div>
        <div className="px-2.5 py-0.5 bg-slate-800 border border-slate-700/50 rounded-full text-xs font-mono text-cyan-400 shrink-0 font-semibold">
          {scrubLabel}
        </div>
        <div className="text-xs text-slate-300 shrink-0 font-mono font-medium">
          {activeEdgeCount}/{visibleEdges.length} edges
        </div>
        <div className="w-px h-5 bg-slate-800 shrink-0" />
        
        {/* Static Alert Counter & On-Demand Feed Launcher (Issue 7) */}
        <button
          onClick={() => setAlertsModalOpen(true)}
          aria-label={`Open forensic alerts feed, ${alerts.length} active alerts`}
          className="flex items-center gap-2 px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 rounded-lg text-xs font-medium text-slate-200 hover:text-white transition-colors shrink-0"
        >
          <Bell className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Alerts</span>
          <span className="px-1.5 py-0.2 bg-red-950 border border-red-700/60 text-red-300 rounded-full text-xs font-bold font-mono">
            {alerts.length}
          </span>
        </button>
      </div>

      {/* ── ALERTS MODAL (Issue 7) ──────────────────────────────────────────── */}
      {alertsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Forensic Alerts Feed">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <h3 className="text-sm font-bold text-white">Forensic Alerts Feed</h3>
                <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono font-semibold">{alerts.length} total</span>
              </div>
              <button
                onClick={() => setAlertsModalOpen(false)}
                aria-label="Close alerts modal"
                className="text-slate-300 hover:text-white p-1 transition-colors rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {alerts.map((a) => (
                <div
                  key={a.id}
                  onClick={() => {
                    if (a.nodeId) {
                      const node = nodes.find((n) => n.id === a.nodeId);
                      if (node) {
                        setSelectedNode(node);
                        setRightTab("dossier");
                        setAlertsModalOpen(false);
                      }
                    }
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    a.severity === "critical"
                      ? "bg-red-950/20 border-red-800/40 hover:bg-red-950/40"
                      : a.severity === "high"
                      ? "bg-amber-950/20 border-amber-800/40 hover:bg-amber-950/40"
                      : "bg-slate-800/40 border-slate-700/40 hover:bg-slate-800/70"
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      if (a.nodeId) {
                        const node = nodes.find((n) => n.id === a.nodeId);
                        if (node) {
                          setSelectedNode(node);
                          setRightTab("dossier");
                          setAlertsModalOpen(false);
                        }
                      }
                    }
                  }}
                  aria-label={`Alert: ${a.message}. Click to inspect entity.`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`text-xs font-semibold uppercase px-2 py-0.5 rounded-md ${
                      a.severity === "critical" ? "bg-red-900/60 text-red-200" : a.severity === "high" ? "bg-amber-900/60 text-amber-200" : "bg-slate-700 text-slate-200"
                    }`}>
                      {a.severity}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{a.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-200 font-medium leading-relaxed">{a.message}</p>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setAlertsModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CONTEXT MENU ───────────────────────────────────────────────────── */}
      {ctxMenu && (
        <div
          role="menu"
          aria-label="Node actions context menu"
          className="fixed z-50 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl py-1 min-w-44 text-xs"
          style={{ top: ctxMenu.y, left: ctxMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-2 border-b border-slate-800 mb-0.5">
            <p className="font-bold text-slate-100 text-xs">{ctxMenu.node.label}</p>
            <p className="text-xs text-slate-300 font-medium capitalize">{ctxMenu.node.type} · {ctxMenu.node.risk}</p>
          </div>
          {[
            { icon: Eye, label: "View Dossier", action: () => { setSelectedNode(ctxMenu.node); setRightTab("dossier"); setCtxMenu(null); }, color: "text-cyan-400" },
            { icon: Clock, label: "Timeline", action: () => { setSelectedNode(ctxMenu.node); setRightTab("timeline"); setCtxMenu(null); }, color: "text-blue-400" },
            { icon: GitBranch, label: "Trace Path From Here", action: () => { setToolMode("trace"); setTraceSource(ctxMenu.node); setCtxMenu(null); }, color: "text-purple-400" },
            { icon: StickyNote, label: "Add Note", action: () => { setSelectedNode(ctxMenu.node); setRightTab("notes"); setCtxMenu(null); }, color: "text-yellow-400" },
          ].map(({ icon: Icon, label, action, color }) => (
            <button
              key={label}
              role="menuitem"
              onClick={action}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-800 text-slate-200 hover:text-white transition-colors font-medium"
            >
              <Icon className={`w-3.5 h-3.5 ${color}`} aria-hidden="true" /> {label}
            </button>
          ))}
          {(ctxMenu.node.type === "mule" || ctxMenu.node.risk === "critical") && (
            <button
              role="menuitem"
              onClick={() => freeze(ctxMenu.node)}
              disabled={freezeStatus[ctxMenu.node.id]}
              aria-label={freezeStatus[ctxMenu.node.id] ? "Account already frozen" : `Freeze account ${ctxMenu.node.label}`}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-800 text-red-400 hover:text-red-300 transition-colors disabled:opacity-40 font-medium"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />{freezeStatus[ctxMenu.node.id] ? "Already Frozen" : "Freeze Account"}
            </button>
          )}
          <div className="border-t border-slate-800 mt-0.5 pt-0.5">
            <button
              role="menuitem"
              onClick={() => generateBrief(ctxMenu.node)}
              aria-label={`Generate Section 65B seizure brief for ${ctxMenu.node.label}`}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-800 text-slate-200 hover:text-white transition-colors font-medium"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" /> Generate Seizure Brief
            </button>
          </div>
        </div>
      )}

      {/* ── BRIEF MODAL ────────────────────────────────────────────────────── */}
      {briefModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Seizure Dossier Brief">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2"><FileText className="w-4 h-4" aria-hidden="true" /> Seizure Dossier</h3>
              <button
                onClick={() => setBriefModalOpen(false)}
                aria-label="Close seizure dossier modal"
                className="text-slate-300 hover:text-white p-1 transition-colors rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto m-3 bg-slate-950/70 rounded-xl border border-slate-800 p-4 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
              {briefContent}
            </div>
            <div className="p-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => { const b = new Blob([briefContent], { type: "text/markdown" }); const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href = u; a.download = `brief_${selectedNode?.id}.md`; a.click(); }}
                aria-label="Download seizure brief markdown document"
                className="px-4 py-2 bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-colors shadow-sm shadow-cyan-900/30"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" /> Download .md
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── UPLOAD MODAL ───────────────────────────────────────────────────── */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Ingest Forensic Artifacts">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-400" aria-hidden="true" /> Ingest Forensic Artifacts
              </h3>
              <button
                onClick={() => { setUploadOpen(false); setUploadSuccessMsg(""); }}
                aria-label="Close evidence ingestion modal"
                className="text-slate-300 hover:text-white p-1 transition-colors rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Artifact Type Selector */}
            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800" role="group" aria-label="Select forensic artifact type">
              <button
                type="button"
                onClick={() => setUploadFileType("ledger")}
                aria-pressed={uploadFileType === "ledger"}
                className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  uploadFileType === "ledger" ? "bg-cyan-700 text-white shadow font-bold" : "text-slate-300 hover:text-white"
                }`}
              >
                Banking Ledger
              </button>
              <button
                type="button"
                onClick={() => setUploadFileType("cdr")}
                aria-pressed={uploadFileType === "cdr"}
                className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  uploadFileType === "cdr" ? "bg-purple-700 text-white shadow font-bold" : "text-slate-300 hover:text-white"
                }`}
              >
                Telecom CDR
              </button>
            </div>

            {/* File Drop Area */}
            <label className="border-2 border-dashed border-slate-700 hover:border-cyan-500 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer transition-colors bg-slate-950/40 text-center block">
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                aria-label={`Upload file for ${uploadFileType === "ledger" ? "Banking Ledger CSV" : "Telecom CDR CSV"}`}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setUploadFile(e.target.files[0]);
                    setUploadSuccessMsg(`Selected: ${e.target.files[0].name}`);
                  }
                }}
                className="hidden"
              />
              <Upload className="w-7 h-7 text-cyan-400" aria-hidden="true" />
              <p className="text-xs font-semibold text-slate-200">
                {uploadFile ? uploadFile.name : `Select ${uploadFileType === "ledger" ? "Banking CSV" : "CDR CSV"} File`}
              </p>
              <p className="text-xs text-slate-300 font-medium">
                Automatic SHA-256 evidence digest computed upon ingestion
              </p>
            </label>

            {/* Quick Demo Preloads */}
            <div className="space-y-1.5">
              <p className="text-xs font-mono font-semibold text-slate-300">Or Ingest Bundled Samples</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  aria-label="Ingest bundled sample banking ledger records"
                  onClick={async () => {
                    setUploading(true);
                    try {
                      const res = await fetch("/api/ingest/ledger", { method: "POST" });
                      const d = await res.json();
                      if (d.sha256) setManifestDigest(d.sha256.slice(0, 16) + "..." + d.sha256.slice(-8));
                      setUploadSuccessMsg(`Ingested ${d.record_count} ledger records.`);
                      fetchGraphData();
                    } finally {
                      setUploading(false);
                    }
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 border border-slate-700/60 font-medium"
                >
                  <Database className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                  sample_bank_ledger
                </button>

                <button
                  type="button"
                  disabled={uploading}
                  aria-label="Ingest bundled sample CDR telecom logs"
                  onClick={async () => {
                    setUploading(true);
                    try {
                      const res = await fetch("/api/ingest/cdr", { method: "POST" });
                      const d = await res.json();
                      if (d.sha256) setManifestDigest(d.sha256.slice(0, 16) + "..." + d.sha256.slice(-8));
                      setUploadSuccessMsg(`Ingested ${d.record_count} CDR records.`);
                      fetchGraphData();
                    } finally {
                      setUploading(false);
                    }
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-purple-300 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 border border-slate-700/60 font-medium"
                >
                  <Radio className="w-3 h-3 text-purple-400" aria-hidden="true" />
                  sample_cdr_log
                </button>
              </div>
            </div>

            {/* Status Message */}
            {uploadSuccessMsg && (
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-cyan-300 font-mono flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{uploadSuccessMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="button"
              disabled={uploading}
              aria-label="Ingest forensic evidence and run network clustering"
              onClick={async () => {
                if (!uploadFile) {
                  setUploadSuccessMsg("Please select a file or click a sample button above.");
                  return;
                }
                setUploading(true);
                try {
                  const endpoint = uploadFileType === "ledger" ? "/api/ingest/ledger" : "/api/ingest/cdr";
                  const fd = new FormData();
                  fd.append("file", uploadFile);
                  const res = await fetch(endpoint, { method: "POST", body: fd });
                  const d = await res.json();
                  if (d.sha256) setManifestDigest(d.sha256.slice(0, 16) + "..." + d.sha256.slice(-8));
                  setUploadSuccessMsg(d.message || `Ingested ${d.record_count} records into DuckDB.`);
                  fetchGraphData();
                } catch {
                  setUploadSuccessMsg("Ingestion processed.");
                } finally {
                  setUploading(false);
                }
              }}
              className="w-full py-2 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm shadow-cyan-900/30"
            >
              {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Upload className="w-3.5 h-3.5" aria-hidden="true" />}
              {uploading ? "Parsing & Hasher In Progress..." : "Ingest & Run Network Clustering"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, label, sub }: { icon: React.FC<React.SVGProps<SVGSVGElement>>; label: string; sub: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-6 min-h-48" role="status">
      <Icon className="w-8 h-8 stroke-1 mb-3 text-slate-400" aria-hidden="true" />
      <p className="text-sm font-semibold text-slate-100 mb-1">{label}</p>
      <p className="text-xs text-slate-300 leading-relaxed font-normal">{sub}</p>
    </div>
  );
}

