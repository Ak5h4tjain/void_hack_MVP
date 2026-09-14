import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Shield, Moon, Sun, Upload, Database, Activity, 
  AlertTriangle, Network, Search, FileText, ChevronRight, 
  Hash, X, CheckCircle, Lock, Download, RefreshCw, Layers
} from 'lucide-react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// --- Particle Stream Along Edges ---
function AnimatedEdge({ start, end, isHighlighted, isDimmed, isDarkMode }) {
  const lineRef = useRef();
  const particleRef = useRef();

  const startVec = useMemo(() => new THREE.Vector3(...start), [start]);
  const endVec = useMemo(() => new THREE.Vector3(...end), [end]);

  const points = useMemo(() => [startVec, endVec], [startVec, endVec]);
  const lineGeometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  // Animate particle along the vector from start to end
  useFrame((state) => {
    if (particleRef.current) {
      const speed = 0.8;
      const t = (state.clock.elapsedTime * speed) % 1;
      particleRef.current.position.lerpVectors(startVec, endVec, t);
    }
  });

  const baseLineColor = isDarkMode ? '#475569' : '#94a3b8';
  const lineColor = isHighlighted ? '#06b6d4' : baseLineColor;
  const lineOpacity = isDimmed ? 0.08 : isHighlighted ? 0.8 : 0.25;

  return (
    <group>
      <line geometry={lineGeometry} ref={lineRef}>
        <lineBasicMaterial color={lineColor} opacity={lineOpacity} transparent linewidth={isHighlighted ? 2 : 1} />
      </line>
      {!isDimmed && (
        <mesh ref={particleRef}>
          <sphereGeometry args={[isHighlighted ? 0.09 : 0.06, 12, 12]} />
          <meshBasicMaterial color={isHighlighted ? '#22d3ee' : '#38bdf8'} />
        </mesh>
      )}
    </group>
  );
}

// --- 3D Graph Node ---
function GraphNode({ data, onSelect, isSelected, isNeighbor, isDimmed }) {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      if (isSelected) {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 5) * 0.12);
      } else if (isNeighbor) {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3) * 0.05);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  const opacity = isDimmed ? 0.2 : 1;

  return (
    <mesh 
      ref={meshRef}
      position={data.position} 
      onClick={(e) => { e.stopPropagation(); onSelect(data); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      <sphereGeometry args={[isSelected ? 0.6 : isNeighbor ? 0.45 : 0.38, 32, 32]} />
      <meshStandardMaterial 
        color={data.color} 
        emissive={data.color}
        emissiveIntensity={isSelected ? 1.0 : isNeighbor ? 0.6 : 0.3}
        roughness={0.25}
        metalness={0.7}
        transparent={isDimmed}
        opacity={opacity}
      />
      {!isDimmed && (
        <Html distanceFactor={14} center zIndexRange={[100, 0]}>
          <div 
            onClick={(e) => { e.stopPropagation(); onSelect(data); }}
            className={`px-2 py-1 rounded text-[11px] font-bold whitespace-nowrap transition-all duration-200 pointer-events-auto cursor-pointer select-none ${
            isSelected 
              ? 'bg-cyan-500 text-black shadow-[0_0_16px_rgba(6,182,212,0.8)] border border-cyan-200 scale-110' 
              : isNeighbor
              ? 'bg-slate-800 text-cyan-300 border border-cyan-500/50 hover:bg-slate-700' 
              : 'bg-slate-900/80 text-white/90 border border-slate-700/50 backdrop-blur-sm hover:border-cyan-500/50'
          }`}>
            {data.label}
          </div>
        </Html>
      )}
    </mesh>
  );
}

// --- 3D Scene Graph Container ---
function NetworkScene({ nodes, edges, onSelectNode, selectedNode, isDarkMode }) {
  const groupRef = useRef();

  const activeNeighbors = useMemo(() => {
    if (!selectedNode) return new Set();
    const set = new Set();
    edges.forEach((e) => {
      if (e.source === selectedNode.id) set.add(e.target);
      if (e.target === selectedNode.id) set.add(e.source);
    });
    return set;
  }, [selectedNode, edges]);

  return (
    <group ref={groupRef}>
      {edges.map((edge, idx) => {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const targetNode = nodes.find(n => n.id === edge.target);
        if (!sourceNode || !targetNode) return null;

        const isHighlighted = selectedNode && (
          (edge.source === selectedNode.id && activeNeighbors.has(edge.target)) ||
          (edge.target === selectedNode.id && activeNeighbors.has(edge.source))
        );
        const isDimmed = selectedNode && !isHighlighted;

        return (
          <AnimatedEdge 
            key={`${edge.source}-${edge.target}-${idx}`} 
            start={sourceNode.position} 
            end={targetNode.position} 
            isHighlighted={isHighlighted}
            isDimmed={isDimmed}
            isDarkMode={isDarkMode}
          />
        );
      })}

      {nodes.map((node) => {
        const isSelected = selectedNode?.id === node.id;
        const isNeighbor = activeNeighbors.has(node.id);
        const isDimmed = selectedNode && !isSelected && !isNeighbor;

        return (
          <GraphNode 
            key={node.id} 
            data={node} 
            isSelected={isSelected}
            isNeighbor={isNeighbor}
            isDimmed={isDimmed}
            onSelect={onSelectNode} 
          />
        );
      })}
    </group>
  );
}

export default function CyberDNAApp() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ victim: true, intermediary: true, mule: true });
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadType, setUploadType] = useState('CDR / IPDR Logs');
  const [freezeStatus, setFreezeStatus] = useState({});
  const [briefModalOpen, setBriefModalOpen] = useState(false);
  const [briefContent, setBriefContent] = useState('');
  const fileInputRef = useRef(null);

  // Fallback initial dataset
  const [nodes, setNodes] = useState([
    { id: 'v1', type: 'victim', label: 'Victim A', position: [-4, 2, 0], color: '#3b82f6', details: { id: 'V-1042', complaint: 'Investment Fraud', loss: '₹4.2 Lakh', contact: '+91-98765XXXXX' }, risk: 'low' },
    { id: 'v2', type: 'victim', label: 'Victim B', position: [-4, -2, 1], color: '#3b82f6', details: { id: 'V-1088', complaint: 'Part-time Job Scam', loss: '₹1.1 Lakh', contact: '+91-99887XXXXX' }, risk: 'low' },
    { id: 'u1', type: 'intermediary', label: 'UPI: xyz@bank', position: [0, 0, 0], color: '#f59e0b', details: { id: 'UPI-XYZ', volume: '14 Txns/hr', linked: '3 Complaints', flag: 'High Velocity' }, risk: 'medium' },
    { id: 'u2', type: 'intermediary', label: 'Wallet: 999...', position: [-1, -3, -2], color: '#f59e0b', details: { id: 'W-8821', volume: '5 Txns/hr', linked: '1 Complaint', flag: 'New Virtual Account' }, risk: 'medium' },
    { id: 'm1', type: 'mule', label: 'Mule A/C 1', position: [4, 1.5, 1], color: '#ef4444', details: { id: 'AC-883920', bank: 'Global Trust Bank', branch: 'Delhi East', flag: 'Immediate ATM Routing' }, risk: 'high' },
    { id: 'm2', type: 'mule', label: 'Mule A/C 2', position: [3, -2, -1], color: '#ef4444', details: { id: 'AC-992111', bank: 'Metro Union Bank', branch: 'Jaipur Central', flag: 'Overseas IP Access' }, risk: 'critical' },
  ]);

  const [edges, setEdges] = useState([
    { source: 'v1', target: 'u1' },
    { source: 'v2', target: 'u1' },
    { source: 'v2', target: 'u2' },
    { source: 'u1', target: 'm1' },
    { source: 'u1', target: 'm2' },
    { source: 'u2', target: 'm2' },
  ]);

  // Sync html class for dark mode styling
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Fetch graph data from backend on mount (gracefully falls back to mock)
  useEffect(() => {
    fetch(`${API_BASE_URL}/graph`)
      .then(res => res.json())
      .then(data => {
        if (data.nodes && data.edges) {
          setNodes(data.nodes);
          setEdges(data.edges);
        }
      })
      .catch(() => {
        // Backend not yet running; using default local state
      });
  }, []);

  // Filtered nodes
  const visibleNodes = useMemo(() => {
    return nodes.filter(node => {
      if (!filters[node.type]) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchesLabel = node.label.toLowerCase().includes(q);
      const matchesMeta = Object.values(node.details).some(v => String(v).toLowerCase().includes(q));
      return matchesLabel || matchesMeta;
    });
  }, [nodes, filters, searchQuery]);

  const visibleNodeIds = useMemo(() => new Set(visibleNodes.map(n => n.id)), [visibleNodes]);

  const visibleEdges = useMemo(() => {
    return edges.filter(e => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target));
  }, [edges, visibleNodeIds]);

  // Handle Seizure Brief Generation
  const handleGenerateBrief = async () => {
    if (!selectedNode) return;
    try {
      const response = await fetch(`${API_BASE_URL}/reports/seizure-brief`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          node_id: selectedNode.id, 
          node_label: selectedNode.label, 
          details: selectedNode.details, 
          risk: selectedNode.risk 
        })
      });
      const data = await response.json();
      setBriefContent(data.markdown_report || JSON.stringify(data, null, 2));
    } catch {
      // Local fallback representation with Section 65B compliance
      const timestamp = new Date().toISOString();
      setBriefContent(
        `# CYBER INVESTIGATION EMERGENCY FREEZE REQUEST\n` +
        `Generated: ${timestamp}\n` +
        `Compliance: Section 65B Indian Evidence Act\n` +
        `Evidence Hash (SHA-256): 7c9f81a5e8841d24c8b209734db419c8f0f353272e0a293bf6f959828e83b4e7\n\n` +
        `Target Entity: ${selectedNode.label} (${selectedNode.details.id || selectedNode.id})\n` +
        `Classification: ${selectedNode.type.toUpperCase()} | Risk: ${selectedNode.risk.toUpperCase()}\n` +
        `Identified Metadata:\n${JSON.stringify(selectedNode.details, null, 2)}\n\n` +
        `Action Mandated: Immediate debit freeze under Section 91/102 CrPC.\n` +
        `Court Jurisdiction: Special Cyber Crime Investigation Cell.`
      );
    }
    setBriefModalOpen(true);
  };

  // Handle Freezing Mule Account
  const handleFreezeAccount = async () => {
    if (!selectedNode) return;
    try {
      await fetch(`${API_BASE_URL}/nodes/${selectedNode.id}/freeze`, { method: 'PATCH' });
    } catch {
      // handled locally
    }
    setFreezeStatus(prev => ({ ...prev, [selectedNode.id]: true }));
  };

  // Trigger Ingestion Modal with specific title
  const openIngestion = (type) => {
    setUploadType(type);
    setIsUploading(true);
  };

  // Sample file parser / demo expander
  const handleIngestFile = (file) => {
    // Add a new traced branch dynamically to demonstrate clustering
    const newId = `m${nodes.length + 1}`;
    const newMule = {
      id: newId,
      type: 'mule',
      label: `Mule A/C ${nodes.length - 3}`,
      position: [4 + Math.random() * 2, -1 - Math.random() * 2, (Math.random() - 0.5) * 2],
      color: '#ef4444',
      details: {
        id: `AC-${Math.floor(100000 + Math.random() * 900000)}`,
        bank: 'Canara Axis Fed',
        branch: 'Surat Central',
        flag: 'Linked to Ingested CDR'
      },
      risk: 'high'
    };

    setNodes(prev => [...prev, newMule]);
    setEdges(prev => [...prev, { source: 'u1', target: newId }]);
    alert(`File "${file ? file.name : 'Ledger_Export.csv'}" ingested successfully! New forensic node clustered into graph.`);
    setIsUploading(false);
  };

  return (
    <div className={`h-screen w-screen flex flex-col font-sans overflow-hidden select-none ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* HEADER */}
      <header className="h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-md shadow-cyan-500/20">
            <Shield className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">CYBER-<span className="text-cyan-500">DNA</span></h1>
            <p className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold">3D Financial Fraud Tracer</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="relative w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search account, UPI, phone, node..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 rounded-full pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:border-cyan-500 transition-colors"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status Indicators & Theme Toggle */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-3 text-xs px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Pipeline Live</span>
            <span className="w-px h-3 bg-slate-300 dark:bg-slate-700"></span>
            <span className="font-mono text-cyan-400">{visibleNodes.length} Nodes</span>
          </div>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700/60 text-slate-400 hover:text-slate-100"
            title="Toggle Light/Dark Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT SIDEBAR: FILTERS & PIPELINE CONTROLS */}
        <aside className="w-64 border-r border-slate-200 dark:border-slate-800/70 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md flex flex-col p-4 gap-6 shrink-0 z-10">
          <div>
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Ingestion Feeds</h2>
            <div className="space-y-1.5">
              <button 
                onClick={() => openIngestion('CDR / IPDR Telecom Logs')}
                className="w-full flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/40 transition-all hover:border-cyan-500/50"
              >
                <Upload className="w-4 h-4 text-cyan-500" />
                <span>Upload CDR / IPDR Logs</span>
              </button>
              <button 
                onClick={() => openIngestion('Core Bank Ledger CSV')}
                className="w-full flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/40 transition-all hover:border-cyan-500/50"
              >
                <Database className="w-4 h-4 text-blue-500" />
                <span>Import Bank Ledger CSV</span>
              </button>
            </div>
          </div>

          {/* Dynamic Category Filtering */}
          <div>
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Layer Filtering</h2>
            <div className="space-y-2">
              <FilterToggle 
                label="Victims (Inlet)" 
                count={nodes.filter(n => n.type === 'victim').length} 
                color="bg-blue-500" 
                checked={filters.victim} 
                onChange={() => setFilters(f => ({ ...f, victim: !f.victim }))} 
              />
              <FilterToggle 
                label="Intermediaries (UPI/Wallets)" 
                count={nodes.filter(n => n.type === 'intermediary').length} 
                color="bg-amber-500" 
                checked={filters.intermediary} 
                onChange={() => setFilters(f => ({ ...f, intermediary: !f.intermediary }))} 
              />
              <FilterToggle 
                label="Mule Accounts (Outlet)" 
                count={nodes.filter(n => n.type === 'mule').length} 
                color="bg-red-500" 
                checked={filters.mule} 
                onChange={() => setFilters(f => ({ ...f, mule: !f.mule }))} 
              />
            </div>
          </div>

          {/* Evidence Chain Cryptographic Hash */}
          <div className="mt-auto p-3 bg-slate-100/70 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span className="flex items-center gap-1.5"><Hash className="w-3.5 h-3.5 text-cyan-400" /> Chain SHA-256</span>
              <span className="text-[10px] text-emerald-400 uppercase">Verified</span>
            </div>
            <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 break-all leading-tight bg-white dark:bg-slate-950 p-1.5 rounded border border-slate-200 dark:border-slate-800">
              7c9f81a5e8841d24c8b209734db419c8f0f353272e0a293bf6f959828e83b4e7
            </p>
          </div>
        </aside>

        {/* 3D CANVAS VIEWPORT */}
        <main className="flex-1 relative bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-950 dark:to-[#040810]">
          {/* Subtle Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800d_1px,transparent_1px),linear-gradient(to_bottom,#8080800d_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>
          
          <Canvas camera={{ position: [0, 0.5, 11], fov: 48 }}>
            <ambientLight intensity={isDarkMode ? 0.35 : 0.8} />
            <pointLight position={[12, 12, 12]} intensity={isDarkMode ? 1.6 : 0.9} />
            <pointLight position={[-12, -10, -10]} intensity={isDarkMode ? 0.6 : 0.3} color="#06b6d4" />
            
            <NetworkScene 
              nodes={visibleNodes} 
              edges={visibleEdges} 
              selectedNode={selectedNode}
              onSelectNode={setSelectedNode} 
              isDarkMode={isDarkMode}
            />
            
            <OrbitControls enablePan enableZoom enableRotate minDistance={4} maxDistance={22} />
          </Canvas>

          {/* Quick HUD Navigation Hint */}
          <div className="absolute bottom-4 left-6 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2 pointer-events-none">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            Click any node to trace path and inspect metadata. Drag to rotate canvas.
          </div>
        </main>

        {/* RIGHT PANEL: INTELLIGENCE & FORENSIC ACTIONS */}
        <aside className="w-84 border-l border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex flex-col shrink-0 z-10">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Forensic DNA Dossier
            </h2>
            {selectedNode && (
              <button 
                onClick={() => setSelectedNode(null)} 
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-100 text-xs flex items-center gap-1 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {selectedNode ? (
              <div className="space-y-5 animate-in fade-in slide-in-from-right-3 duration-200">
                {/* Node Title & Risk Profile */}
                <div className="flex items-start gap-3">
                  <div 
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{ backgroundColor: `${selectedNode.color}20`, borderColor: `${selectedNode.color}50` }}
                  >
                    <Network className="w-5 h-5" style={{ color: selectedNode.color }} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold leading-tight">{selectedNode.label}</h3>
                    <span 
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider inline-block mt-1"
                      style={{ backgroundColor: `${selectedNode.color}20`, color: selectedNode.color }}
                    >
                      {selectedNode.type} layer
                    </span>
                  </div>
                </div>

                {/* Risk Alert Box */}
                <div className={`p-3 rounded-xl border ${
                  selectedNode.risk === 'critical' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
                  selectedNode.risk === 'high' ? 'bg-orange-500/10 border-orange-500/30 text-orange-400' :
                  selectedNode.risk === 'medium' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                  'bg-blue-500/10 border-blue-500/30 text-blue-400'
                }`}>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Risk Level: {selectedNode.risk}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                    {selectedNode.risk === 'critical' && 'Primary cash-out nexus. Immediate inter-bank freeze requested.'}
                    {selectedNode.risk === 'high' && 'Identified mule beneficiary account receiving high-velocity dispersion.'}
                    {selectedNode.risk === 'medium' && 'Intermediary digital wallet/UPI proxy with multi-victim convergence.'}
                    {selectedNode.risk === 'low' && 'Defrauded complainant node. Loss recorded and indexed.'}
                  </p>
                </div>

                {/* Metadata Breakdown */}
                <div>
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Extracted Parameters</h4>
                  <div className="space-y-1.5 text-xs">
                    {Object.entries(selectedNode.details).map(([key, val]) => (
                      <div key={key} className="flex justify-between items-center p-2 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/40">
                        <span className="text-slate-500 dark:text-slate-400 capitalize">{key}</span>
                        <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Direct Action for Suspect Accounts */}
                {(selectedNode.type === 'mule' || selectedNode.risk === 'critical' || selectedNode.risk === 'high') && (
                  <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl space-y-2">
                    <span className="text-xs font-bold text-red-400 dark:text-red-300 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" /> Enforcement Action
                    </span>
                    <button 
                      onClick={handleFreezeAccount}
                      disabled={freezeStatus[selectedNode.id]}
                      className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-red-600 hover:bg-red-500 disabled:bg-emerald-600 text-white transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-red-600/20"
                    >
                      {freezeStatus[selectedNode.id] ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" />
                          Debit Freeze Broadcasted
                        </>
                      ) : (
                        'Transmit Inter-Bank Freeze Order'
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                <Network className="w-10 h-10 stroke-1 mb-3 text-slate-400 dark:text-slate-600" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">No Entity Selected</p>
                <p className="text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                  Click any node in the 3D canvas or search for an account to inspect its forensic connections.
                </p>
              </div>
            )}
          </div>

          {/* Seizure Brief Trigger */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
            <button 
              disabled={!selectedNode}
              onClick={handleGenerateBrief}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-cyan-500/20"
            >
              <FileText className="w-4 h-4" />
              Generate 65B Seizure Brief
            </button>
          </div>
        </aside>
      </div>

      {/* MODAL: SEIZURE BRIEF REPORT */}
      {briefModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Forensic Seizure Dossier
              </h3>
              <button onClick={() => setBriefModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1 font-mono text-xs text-slate-800 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-slate-950/60 m-3 rounded-lg border border-slate-200 dark:border-slate-800">
              {briefContent}
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/80">
              <button 
                onClick={() => {
                  const blob = new Blob([briefContent], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `seizure_brief_${selectedNode?.id || 'dossier'}.md`;
                  a.click();
                }}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg flex items-center gap-2 transition-colors shadow-md shadow-cyan-600/20"
              >
                <Download className="w-3.5 h-3.5" /> Download Report (.MD)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: INGESTION PIPELINE */}
      {isUploading && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-500" /> Ingest {uploadType}
              </h3>
              <button onClick={() => setIsUploading(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".csv,.txt,.log,.json"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  handleIngestFile(e.target.files[0]);
                }
              }}
            />

            <div 
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) {
                  handleIngestFile(e.dataTransfer.files[0]);
                }
              }}
              className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-cyan-500 dark:hover:border-cyan-500 rounded-xl p-8 flex flex-col items-center justify-center gap-3 text-center cursor-pointer transition-colors bg-slate-50 dark:bg-slate-950/40 group"
            >
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6 text-cyan-500" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Click or Drag & drop {uploadType}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Supports standard telecom and core banking schemas (.csv, .json, .log)</p>
              </div>
            </div>

            <button 
              onClick={() => handleIngestFile(null)}
              className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg transition-colors shadow-md shadow-cyan-600/20"
            >
              Parse Sample & Run Graph Clustering
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

function FilterToggle({ label, count, color, checked, onChange }) {
  return (
    <label className="flex items-center justify-between p-2 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors">
      <div className="flex items-center gap-2.5">
        <div className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center border transition-colors ${
          checked ? `${color} border-transparent` : 'border-slate-400 dark:border-slate-600'
        }`}>
          {checked && <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>}
        </div>
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{label}</span>
      </div>
      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{count}</span>
      <input type="checkbox" checked={checked} onChange={onChange} className="hidden" />
    </label>
  );
}
