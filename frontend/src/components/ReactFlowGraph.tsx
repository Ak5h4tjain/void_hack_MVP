import React, { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  Node,
  Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  AlertTriangle,
  Lock,
  Radio,
  Zap,
  CheckCircle,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────
export interface ForensicNodeData {
  id: string;
  type: "victim" | "intermediary" | "mule" | "telecom";
  label: string;
  risk: "low" | "medium" | "high" | "critical";
  caseStatus: string;
  amount: number;
  isFrozen: boolean;
  isInCycle?: boolean;
  betweenness?: number;
  pagerank?: number;
  flowConservation?: number;
  riskScore?: number;
  details: Record<string, any>;
  onSelect?: (node: any) => void;
  onFreeze?: (id: string) => void;
  isSelected?: boolean;
  isHighlightedTrail?: boolean;
}

// ─── Custom Node Components ──────────────────────────────────────────────────

function VictimNode({ data }: { data: ForensicNodeData }) {
  const isSelected = data.isSelected;
  const isTrail = data.isHighlightedTrail;

  return (
    <div
      onClick={() => data.onSelect && data.onSelect(data)}
      className={`relative px-4 py-3 rounded-xl border transition-all duration-300 cursor-pointer min-w-[220px] bg-slate-900 shadow-md ${
        isTrail
          ? "border-amber-400 ring-2 ring-amber-400/50 shadow-amber-500/30 scale-105"
          : isSelected
          ? "border-blue-400 ring-2 ring-blue-400/40 shadow-blue-500/30"
          : "border-blue-500/50 hover:border-blue-400 shadow-blue-900/20"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" aria-hidden="true" />
          <span className="text-[10px] font-mono tracking-wider font-bold text-blue-300 uppercase">
            Victim Origin
          </span>
        </div>
        <span className="text-[10px] font-mono bg-blue-950 text-blue-200 border border-blue-700 px-1.5 py-0.5 rounded font-bold">
          {data.details?.id || data.id}
        </span>
      </div>

      <div className="text-sm font-bold text-white mb-1">{data.label}</div>

      <div className="text-[11px] text-slate-300 mb-2 truncate max-w-[200px]">
        {data.details?.complaint || "Fraud Complaint Reported"}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 pt-1.5 mt-1 text-[11px]">
        <span className="text-slate-300 font-medium">Reported Loss</span>
        <span className="font-mono font-bold text-blue-300">
          ₹{(data.amount || 0).toLocaleString("en-IN")}
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-blue-400 !border-2 !border-slate-900"
      />
    </div>
  );
}

function IntermediaryNode({ data }: { data: ForensicNodeData }) {
  const isSelected = data.isSelected;
  const isTrail = data.isHighlightedTrail;
  const isInCycle = data.isInCycle;

  return (
    <div
      onClick={() => data.onSelect && data.onSelect(data)}
      className={`relative px-4 py-3 rounded-xl border transition-all duration-300 cursor-pointer min-w-[230px] bg-slate-900 shadow-md ${
        isTrail
          ? "border-amber-400 ring-2 ring-amber-400/50 shadow-amber-500/30 scale-105"
          : isSelected
          ? "border-amber-400 ring-2 ring-amber-400/40 shadow-amber-500/30"
          : isInCycle
          ? "border-amber-500 ring-1 ring-amber-500/60 shadow-amber-900/40"
          : "border-amber-500/50 hover:border-amber-400 shadow-amber-900/20"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-amber-400 !border-2 !border-slate-900"
      />

      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
          <span className="text-[10px] font-mono tracking-wider font-bold text-amber-300 uppercase">
            Layering Conduit
          </span>
        </div>
        {isInCycle && (
          <span className="text-[9px] font-mono bg-red-950 text-red-200 border border-red-700 px-1 py-0.5 rounded font-bold animate-pulse">
            CYCLE RING
          </span>
        )}
      </div>

      <div className="text-sm font-bold text-white mb-1">{data.label}</div>

      <div className="grid grid-cols-2 gap-1.5 text-[10px] border-t border-slate-800 pt-1.5 mb-1.5 font-mono">
        <div>
          <span className="text-slate-300 font-medium">Flow Ratio: </span>
          <span className="text-amber-200 font-bold">
            {((data.flowConservation || 0) * 100).toFixed(0)}%
          </span>
        </div>
        <div>
          <span className="text-slate-300 font-medium">Risk Score: </span>
          <span className="text-amber-300 font-bold">{data.riskScore || 50}/100</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800">
        <span className="text-slate-300 font-medium">Aggregated Flow</span>
        <span className="font-mono font-bold text-amber-300">
          ₹{(data.amount || 0).toLocaleString("en-IN")}
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-amber-400 !border-2 !border-slate-900"
      />
    </div>
  );
}

function MuleNode({ data }: { data: ForensicNodeData }) {
  const isSelected = data.isSelected;
  const isTrail = data.isHighlightedTrail;
  const isFrozen = data.isFrozen;

  return (
    <div
      onClick={() => data.onSelect && data.onSelect(data)}
      className={`relative px-4 py-3 rounded-xl border transition-all duration-300 cursor-pointer min-w-[240px] bg-slate-900 shadow-md ${
        isFrozen
          ? "border-cyan-500 ring-2 ring-cyan-500/40 shadow-cyan-500/20"
          : isTrail
          ? "border-red-400 ring-2 ring-red-400/50 shadow-red-500/40 scale-105"
          : isSelected
          ? "border-red-400 ring-2 ring-red-400/40 shadow-red-500/30"
          : "border-red-500/50 hover:border-red-400 shadow-red-900/20"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-red-400 !border-2 !border-slate-900"
      />

      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          {isFrozen ? (
            <Lock className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-red-300" aria-hidden="true" />
          )}
          <span
            className={`text-[10px] font-mono tracking-wider font-bold uppercase ${
              isFrozen ? "text-cyan-300" : "text-red-300"
            }`}
          >
            {isFrozen ? "Debit Frozen (Sec 102)" : "Mule Outlet"}
          </span>
        </div>
        <span
          className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
            isFrozen
              ? "bg-cyan-950 text-cyan-200 border border-cyan-700"
              : "bg-red-950 text-red-200 border border-red-700 animate-pulse"
          }`}
        >
          {data.risk}
        </span>
      </div>

      <div className="text-sm font-bold text-white mb-1">{data.label}</div>

      <div className="text-[11px] text-slate-300 mb-2 truncate">
        {data.details?.holder || data.details?.bank || "Target Mule Account"}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 pt-1.5 mt-1 text-[11px]">
        <span className="text-slate-300 font-medium">Dispersal Amount</span>
        <span className="font-mono font-bold text-red-300">
          ₹{(data.amount || 0).toLocaleString("en-IN")}
        </span>
      </div>

      {!isFrozen && data.onFreeze && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onFreeze?.(data.id);
          }}
          aria-label={`Dispatch Section 102 CrPC debit freeze order for ${data.label}`}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-bold tracking-wider font-mono rounded bg-red-700 hover:bg-red-600 text-white shadow-md shadow-red-950/50 transition-colors"
        >
          <Lock className="w-3 h-3" aria-hidden="true" />
          FREEZE (SEC 102 CrPC)
        </button>
      )}

      {isFrozen && (
        <div className="mt-2.5 w-full flex items-center justify-center gap-1 py-1.5 text-[10px] font-mono font-bold rounded bg-cyan-950/80 border border-cyan-700 text-cyan-200">
          <CheckCircle className="w-3 h-3 text-cyan-300" aria-hidden="true" />
          ENFORCEMENT ACTIVE
        </div>
      )}
    </div>
  );
}

function TelecomNode({ data }: { data: ForensicNodeData }) {
  const isSelected = data.isSelected;

  return (
    <div
      onClick={() => data.onSelect && data.onSelect(data)}
      className={`relative px-4 py-3 rounded-xl border transition-all duration-300 cursor-pointer min-w-[210px] bg-slate-900 shadow-md ${
        isSelected
          ? "border-purple-400 ring-2 ring-purple-400/40 shadow-purple-500/30"
          : "border-purple-500/50 hover:border-purple-400 shadow-purple-900/20"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2.5 !h-2.5 !bg-purple-400 !border-2 !border-slate-900"
      />

      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5 text-purple-300" aria-hidden="true" />
          <span className="text-[10px] font-mono tracking-wider font-bold text-purple-300 uppercase">
            Telecom Artifact
          </span>
        </div>
        <span className="text-[9px] font-mono bg-purple-950 text-purple-200 border border-purple-700 px-1 py-0.5 rounded font-bold">
          CDR
        </span>
      </div>

      <div className="text-sm font-bold text-white mb-1">{data.label}</div>

      <div className="text-[10px] font-mono text-slate-300 mb-1">
        {data.details?.tower ? `Tower: ${data.details.tower}` : "Cellular Log"}
      </div>

      {data.details?.multi_sim_burner && (
        <div className="text-[9px] font-mono text-red-200 bg-red-950/80 border border-red-800 px-1.5 py-0.5 rounded mt-1 font-semibold">
          Burner Device (Multi-SIM)
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !bg-purple-400 !border-2 !border-slate-900"
      />
    </div>
  );
}

const nodeTypes = {
  victim: VictimNode,
  intermediary: IntermediaryNode,
  mule: MuleNode,
  telecom: TelecomNode,
};

// ─── Main ReactFlow Component ───────────────────────────────────────────────

interface ReactFlowGraphProps {
  nodes: any[];
  edges: any[];
  muleRings?: any[];
  selectedNode: any | null;
  onSelectNode: (node: any) => void;
  onFreezeNode: (nodeId: string) => void;
  activeTrailNodes: string[];
  activeTrailEdges: string[];
  onTraceMoneyTrail: (victimId?: string) => void;
  isTracing: boolean;
}

export default function ReactFlowGraph({
  nodes: rawNodes,
  edges: rawEdges,
  muleRings = [],
  selectedNode,
  onSelectNode,
  onFreezeNode,
  activeTrailNodes,
  activeTrailEdges,
  onTraceMoneyTrail,
  isTracing,
}: ReactFlowGraphProps) {
  // Compute hierarchical X-Y coordinates
  const flowNodes: Node[] = useMemo(() => {
    // Categorize nodes
    const victims = rawNodes.filter((n) => n.type === "victim");
    const intermediaries = rawNodes.filter((n) => n.type === "intermediary");
    const mules = rawNodes.filter((n) => n.type === "mule");
    const telecoms = rawNodes.filter((n) => n.type === "telecom");

    const mapped: Node[] = [];

    // Column 0: Victims
    victims.forEach((v, idx) => {
      const isTrail = activeTrailNodes.includes(v.id);
      mapped.push({
        id: v.id,
        type: "victim",
        position: { x: 50, y: 120 + idx * 160 },
        data: {
          ...v,
          isSelected: selectedNode?.id === v.id,
          isHighlightedTrail: isTrail,
          onSelect: onSelectNode,
          onFreeze: onFreezeNode,
        },
      });
    });

    // Column 1: Intermediaries
    intermediaries.forEach((u, idx) => {
      const isTrail = activeTrailNodes.includes(u.id);
      mapped.push({
        id: u.id,
        type: "intermediary",
        position: { x: 420, y: 80 + idx * 170 },
        data: {
          ...u,
          isSelected: selectedNode?.id === u.id,
          isHighlightedTrail: isTrail,
          onSelect: onSelectNode,
          onFreeze: onFreezeNode,
        },
      });
    });

    // Column 2: Mules
    mules.forEach((m, idx) => {
      const isTrail = activeTrailNodes.includes(m.id);
      mapped.push({
        id: m.id,
        type: "mule",
        position: { x: 800, y: 100 + idx * 180 },
        data: {
          ...m,
          isSelected: selectedNode?.id === m.id,
          isHighlightedTrail: isTrail,
          onSelect: onSelectNode,
          onFreeze: onFreezeNode,
        },
      });
    });

    // Telecom layer: Placed at top
    telecoms.forEach((t, idx) => {
      mapped.push({
        id: t.id,
        type: "telecom",
        position: { x: 260 + idx * 240, y: -130 },
        data: {
          ...t,
          isSelected: selectedNode?.id === t.id,
          onSelect: onSelectNode,
          onFreeze: onFreezeNode,
        },
      });
    });

    return mapped;
  }, [rawNodes, selectedNode, activeTrailNodes, onSelectNode, onFreezeNode]);

  // Compute edges with high contrast labels
  const flowEdges: Edge[] = useMemo(() => {
    return rawEdges.map((e) => {
      const isTrail = activeTrailEdges.includes(e.id) || activeTrailEdges.includes(`${e.source}|${e.target}`);
      const isTelecom = e.edgeType === "telecom_call";

      return {
        id: e.id,
        source: e.source,
        target: e.target,
        animated: isTrail || !isTelecom,
        style: {
          stroke: isTrail ? "#f59e0b" : isTelecom ? "#a855f7" : "#3b82f6",
          strokeWidth: isTrail ? 3.5 : isTelecom ? 1.5 : 2,
          strokeDasharray: isTelecom ? "5,5" : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isTrail ? "#f59e0b" : isTelecom ? "#a855f7" : "#3b82f6",
        },
        label: e.amount > 0 ? `₹${(e.amount || 0).toLocaleString("en-IN")}` : undefined,
        labelStyle: {
          fill: "#ffffff",
          fontWeight: 700,
          fontFamily: "monospace",
          fontSize: 10,
        },
        labelBgStyle: {
          fill: "#090d16",
          fillOpacity: 0.98,
          stroke: isTrail ? "#f59e0b" : "#3b82f6",
          strokeWidth: 1.5,
        },
        labelBgPadding: [6, 4] as [number, number],
        labelBgBorderRadius: 4,
      };
    });
  }, [rawEdges, activeTrailEdges]);

  return (
    <div className="w-full h-full relative bg-slate-950">
      {/* Floating Toolbar inside graph */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 p-1.5 rounded-lg shadow-xl">
        <button
          onClick={() => onTraceMoneyTrail(selectedNode?.type === "victim" ? selectedNode.id : undefined)}
          aria-label={isTracing ? "Clear active money trail" : "Trace stolen funds trail"}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded transition-all ${
            isTracing
              ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30"
              : "bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
          }`}
        >
          <Zap className="w-3.5 h-3.5" aria-hidden="true" />
          {isTracing ? "Clear Money Trail" : "Trace Stolen Funds Trail"}
        </button>

        {muleRings.length > 0 && (
          <div className="flex items-center gap-1 px-2 py-1 text-[11px] font-mono text-red-300 bg-red-950/80 border border-red-800 rounded font-bold">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse" aria-hidden="true" />
            <span>{muleRings.length} Cyclical Ring(s) Detected</span>
          </div>
        )}
      </div>

      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={2.0}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#1e293b" gap={20} size={1.2} />
        <Controls
          role="region"
          aria-label="Graph viewport navigation and zoom controls"
          className="!bg-slate-900 !border !border-slate-800 !text-slate-200"
        />
        <MiniMap
          nodeColor={(n) => {
            if (n.type === "victim") return "#3b82f6";
            if (n.type === "intermediary") return "#f59e0b";
            if (n.type === "mule") return "#ef4444";
            return "#8b5cf6";
          }}
          className="!bg-slate-900/90 !border !border-slate-800"
          aria-label="MiniMap navigation overview"
        />
      </ReactFlow>
    </div>
  );
}
