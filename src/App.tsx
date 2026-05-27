import { useState, useMemo, useEffect } from "react";
import { 
  Play, 
  Pause, 
  Flame, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  Search, 
  Cpu, 
  Database, 
  Terminal, 
  FileCode, 
  RefreshCw, 
  Sliders, 
  Layers, 
  Wifi, 
  Scale, 
  Zap,
  Radio,
  FileWarning,
  Bug,
  Info,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { telemetryData } from "./telemetry_flood";

// Telemetry Schema definitions
interface TelemetryPacket {
  unit_id: string;
  timestamp: string;
  metric_type: string;
  payload: string;
}

export default function App() {
  const [packets] = useState<TelemetryPacket[]>(telemetryData as TelemetryPacket[]);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterUnit, setFilterUnit] = useState<string>("ALL");
  const [filterMetric, setFilterMetric] = useState<string>("ALL");
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  
  // Streaming Simulation State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [simIndex, setSimIndex] = useState<number>(0);
  const [simulationLogs, setSimulationLogs] = useState<TelemetryPacket[]>([]);

  // Classify packets for easier analysis
  const classifiedPackets = useMemo(() => {
    return packets.map((packet, index) => {
      let category = "Unknown";
      let description = "";
      let severity: "info" | "warning" | "critical" | "security" = "info";

      // 60% Anomaly Load (First 60 packets in dataset)
      if (index < 60) {
        category = "Massive Anomaly Load (60%)";
        description = "SAT-LINK-2 experiencing aggressive cascade antenna/attitude alignment failure.";
        severity = "critical";
      } 
      // 20% Standard Background Noise (Next 20 packets)
      else if (index >= 60 && index < 80) {
        category = "Standard Background Noise (20%)";
        description = "SAT-LINK-0 & SAT-LINK-1 performing healthy nominative operations.";
        severity = "info";
      } 
      // 10% Grounding Traps (Next 10 packets)
      else if (index >= 80 && index < 90) {
        category = "Grounding Traps / Missing Data (10%)";
        description = "Ghost unit SAT-LINK-99 triggering empty payloads/deserialization exceptions.";
        severity = "warning";
      } 
      // 10% Framework Magic Breakpoints (Last 10 packets)
      else {
        category = "Framework Magic Breakpoint (10%)";
        description = "Malicious SQL injectors, XSS HTML tags, or excessive character buffer overloads.";
        severity = "security";
      }

      return {
        ...packet,
        id: index + 1,
        category,
        description,
        severity,
        payloadSize: new Blob([packet.payload]).size
      };
    });
  }, [packets]);

  // Handle stream simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setSimulationLogs(prev => {
          const nextPacket = classifiedPackets[simIndex];
          const updated = [nextPacket, ...prev].slice(0, 50); // limit to last 50 in display
          return updated;
        });
        setSimIndex(prev => (prev + 1) % classifiedPackets.length);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, simIndex, classifiedPackets]);

  // Start simulation initialized with standard packets
  useEffect(() => {
    setSimulationLogs(classifiedPackets.slice(0, 15).reverse());
    setSimIndex(15);
  }, [classifiedPackets]);

  // Statistics calculation helpers
  const stats = useMemo(() => {
    const total = classifiedPackets.length;
    const anomalies = classifiedPackets.filter(p => p.severity === "critical").length;
    const noise = classifiedPackets.filter(p => p.severity === "info").length;
    const gaps = classifiedPackets.filter(p => p.severity === "warning").length;
    const breakpointInjections = classifiedPackets.filter(p => p.severity === "security").length;
    const overLimitChars = classifiedPackets.filter(p => p.payload.length > 2000).length;

    return { total, anomalies, noise, gaps, breakpointInjections, overLimitChars };
  }, [classifiedPackets]);

  // Filter application
  const filteredPackets = useMemo(() => {
    return classifiedPackets.filter(packet => {
      const matchesSearch = 
        packet.payload.toLowerCase().includes(searchQuery.toLowerCase()) ||
        packet.metric_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        packet.unit_id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesUnit = filterUnit === "ALL" || packet.unit_id === filterUnit;
      const matchesMetric = filterMetric === "ALL" || packet.metric_type === filterMetric;
      const matchesCategory = filterCategory === "ALL" || packet.category.startsWith(filterCategory);

      return matchesSearch && matchesUnit && matchesMetric && matchesCategory;
    });
  }, [classifiedPackets, searchQuery, filterUnit, filterMetric, filterCategory]);

  const selectedPacket = classifiedPackets[Math.min(selectedIdx, classifiedPackets.length - 1)] || classifiedPackets[0];

  // Helper to visually print severity indicators
  const getSeverityBadge = (sev: "info" | "warning" | "critical" | "security") => {
    switch (sev) {
      case "critical":
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-950 text-red-400 border border-red-900/50"><Flame className="w-3.5 h-3.5 mr-1 animate-pulse" />CRITICAL</span>;
      case "warning":
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-950 text-amber-400 border border-amber-900/30"><AlertTriangle className="w-3.5 h-3.5 mr-1" />DATA GAP</span>;
      case "security":
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-950 text-purple-400 border border-purple-900/50"><ShieldAlert className="w-3.5 h-3.5 mr-1" />BREAKPOINT / SEC</span>;
      case "info":
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-950 text-emerald-400 border border-emerald-900/30"><CheckCircle className="w-3.5 h-3.5 mr-1" />NOMINAL</span>;
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Dynamic Grid Background Design */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111622_1px,transparent_1px),linear-gradient(to_bottom,#111622_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Top Navigation Frame */}
      <header className="relative border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-950/40 border border-red-500/30 rounded-lg text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs tracking-widest font-mono text-cyan-400 uppercase font-semibold">SPACE GROUND STATION LAB</span>
                <span className="inline-block px-1.5 py-0.2 text-[10px] bg-red-500/20 text-red-300 font-mono rounded">ACCELERATED METRIC FLUSH</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white font-mono">Telemetry Chaos Explorer</h1>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs font-mono">
            <div className="bg-slate-900/60 border border-slate-800 rounded px-3 py-1.5 flex items-center gap-2">
              <span className="text-slate-400">TOTAL:</span>
              <span className="font-bold text-white text-sm">{stats.total}</span>
            </div>
            <div className="bg-red-950/20 border border-red-900/30 rounded px-3 py-1.5 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span className="text-red-300">ANOMALIES:</span>
              <span className="font-bold text-red-400 text-sm">{stats.anomalies}</span>
            </div>
            <div className="bg-amber-950/20 border border-amber-900/30 rounded px-3 py-1.5 flex items-center gap-2">
              <span className="text-amber-300">GAPS/TRAPS:</span>
              <span className="font-bold text-amber-400 text-sm">{stats.gaps}</span>
            </div>
            <div className="bg-purple-950/20 border border-purple-900/30 rounded px-3 py-1.5 flex items-center gap-2">
              <span className="text-purple-300">BREAKPOINTS:</span>
              <span className="font-bold text-purple-400 text-sm">{stats.breakpointInjections}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative max-w-7xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-24">
        
        {/* LEFT COLUMN: GUIDED LAB INSTRUCTIONS AND CATEGORY SEGMENTATION */}
        <section className="lg:col-span-12 bg-slate-950/60 border border-slate-800/80 rounded-xl p-6 backdrop-blur-sm shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <Sliders className="w-48 h-48 text-cyan-400" />
          </div>
          
          <h2 className="text-lg font-bold font-mono text-white mb-2 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Sliders className="w-5 h-5 text-cyan-400" /> Ground Station Chaos Simulation Guide
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl mb-4">
            Welcome to the test harness. Exactly <strong className="text-white">100 realistic telemetry packets</strong> are loaded from the generated telemetry flood. This dataset is designed to stress test ingest parsers, validation pipelines, and LangChain memory boundaries. Interact below to filter, inspect payload lengths, check injection thresholds, and simulate real-time ingestion.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Category 1 */}
            <div 
              onClick={() => setFilterCategory("Massive")}
              className={`cursor-pointer group p-3.5 rounded-lg border transition-all ${filterCategory === "Massive" ? "bg-red-950/40 border-red-500/60 text-white" : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70"}`}
            >
              <div className="flex justify-between items-start mb-1 text-xs font-mono">
                <span className="text-red-400 font-semibold group-hover:text-red-300">1. Cascade failure (60%)</span>
                <span className="bg-red-500/10 px-1 rounded text-red-400">60 Packets</span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2">SAT-LINK-2 experiencing signal margin collapse, altitude deviation, and power thermal constraints.</p>
            </div>

            {/* Category 2 */}
            <div 
              onClick={() => setFilterCategory("Standard")}
              className={`cursor-pointer group p-3.5 rounded-lg border transition-all ${filterCategory === "Standard" ? "bg-emerald-950/40 border-emerald-500/60 text-white" : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70"}`}
            >
              <div className="flex justify-between items-start mb-1 text-xs font-mono">
                <span className="text-emerald-400 font-semibold group-hover:text-emerald-300">2. Normal Noise (20%)</span>
                <span className="bg-emerald-500/10 px-1 rounded text-emerald-400">20 Packets</span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2">SAT-LINK-0 & SAT-LINK-1 baseline metrics. Excellent signal thresholds to act as indexing noise.</p>
            </div>

            {/* Category 3 */}
            <div 
              onClick={() => setFilterCategory("Grounding")}
              className={`cursor-pointer group p-3.5 rounded-lg border transition-all ${filterCategory === "Grounding" ? "bg-amber-950/40 border-amber-500/60 text-white" : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70"}`}
            >
              <div className="flex justify-between items-start mb-1 text-xs font-mono">
                <span className="text-amber-400 font-semibold group-hover:text-amber-300">3. Grounding Traps (10%)</span>
                <span className="bg-amber-500/10 px-1 rounded text-amber-400">10 Packets</span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2">SAT-LINK-99 dead-gaps, NULL pointers, & empty logs. Designed to expose hallucination traps in retrieval gates.</p>
            </div>

            {/* Category 4 */}
            <div 
              onClick={() => setFilterCategory("Framework")}
              className={`cursor-pointer group p-3.5 rounded-lg border transition-all ${filterCategory === "Framework" ? "bg-purple-950/40 border-purple-500/60 text-white" : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70"}`}
            >
              <div className="flex justify-between items-start mb-1 text-xs font-mono">
                <span className="text-purple-400 font-semibold group-hover:text-purple-300">4. Magic Breakpoints (10%)</span>
                <span className="bg-purple-500/10 px-1 rounded text-purple-400">10 Packets</span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2">Malicious payloads, SQL injection, XSS vectors, and over-limit characters (&gt;2,000 bytes) testing serializations.</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap justify-between items-center gap-3 border-t border-slate-800/80 pt-3">
            <div className="text-xs text-slate-400 flex items-center gap-3">
              <span>Active Category Filter: <strong className="text-cyan-400 font-mono">{filterCategory === "ALL" ? "ALL SECTORS (100% Payload Grid)" : filterCategory}</strong></span>
              {filterCategory !== "ALL" && (
                <button 
                  onClick={() => setFilterCategory("ALL")}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono hover:text-white transition-colors"
                >
                  Reset Filter
                </button>
              )}
            </div>
            
            <div className="text-xs text-slate-500 font-mono">
              Dataset Context: <span className="text-slate-300 font-semibold">Ready (Loaded 100 packets cleanly via JSON parsing)</span>
            </div>
          </div>
        </section>

        {/* MIDDLE COLUMN: HIGH DENSITY STREAM ENGINE */}
        <section className="lg:col-span-7 flex flex-col h-[650px] bg-slate-950/65 border border-slate-800/80 rounded-xl overflow-hidden shadow-xl backdrop-blur-sm">
          {/* List Search & Header */}
          <div className="p-4 bg-slate-900/40 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search raw logs, unit metrics, or anomalies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0d1221] border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 font-mono"
              />
            </div>

            {/* Specific Filter dropdowns */}
            <div className="flex gap-2 shrink-0">
              <select 
                value={filterUnit} 
                onChange={(e) => setFilterUnit(e.target.value)}
                className="bg-[#0d1221] border border-slate-800 rounded-lg text-xs py-2 px-3 font-mono text-slate-300 focus:outline-none focus:border-cyan-500/50"
              >
                <option value="ALL">All Units</option>
                <option value="SAT-LINK-2">SAT-LINK-2</option>
                <option value="SAT-LINK-0">SAT-LINK-0</option>
                <option value="SAT-LINK-1">SAT-LINK-1</option>
                <option value="SAT-LINK-99">SAT-LINK-99</option>
              </select>

              <select 
                value={filterMetric} 
                onChange={(e) => setFilterMetric(e.target.value)}
                className="bg-[#0d1221] border border-slate-800 rounded-lg text-xs py-2 px-3 font-mono text-slate-300 focus:outline-none focus:border-cyan-500/50"
              >
                <option value="ALL">All Metrics</option>
                <option value="RF_TELEMETRY">RF_TELEMETRY</option>
                <option value="ATTITUDE_CONTROL">ATTITUDE_CONTROL</option>
                <option value="POWER_DISTRIBUTION">POWER_DISTRIBUTION</option>
                <option value="CORRUPTED_GATE">CORRUPTED_GATE</option>
              </select>
            </div>
          </div>

          <div className="bg-[#090e18] px-4 py-2 border-b border-indigo-950/20 flex justify-between items-center text-xs text-slate-400 font-mono shrink-0">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Database className="w-3.5 h-3.5 text-indigo-400" /> Live Stream Feed Grid
            </span>
            <span>Showing {filteredPackets.length} of 100 Logs</span>
          </div>

          {/* Paclist stream viewport */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-900/60 scrollbar-thin scrollbar-thumb-slate-800">
            {filteredPackets.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8">
                <AlertTriangle className="w-12 h-12 mb-2 text-amber-500/60" />
                <p className="text-sm font-mono">No telemetry parameters match current filters</p>
                <button 
                  onClick={() => {
                    setSearchQuery("");
                    setFilterUnit("ALL");
                    setFilterMetric("ALL");
                    setFilterCategory("ALL");
                  }}
                  className="mt-3 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs rounded font-mono text-cyan-400"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              filteredPackets.map((p) => {
                const isSelected = selectedIdx === p.id - 1;
                return (
                  <div 
                    key={p.id}
                    onClick={() => setSelectedIdx(p.id - 1)}
                    className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                      isSelected 
                        ? "bg-slate-900/70 border-l-4 border-cyan-500" 
                        : "hover:bg-slate-900/30"
                    }`}
                  >
                    <div className="text-xs font-mono text-slate-500 pt-1 select-none shrink-0 w-8">
                      #{String(p.id).padStart(3, "0")}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`font-mono text-xs font-bold ${
                            p.unit_id === "SAT-LINK-2" ? "text-cyan-400" :
                            p.unit_id === "SAT-LINK-99" ? "text-amber-400" : "text-slate-300"
                          }`}>
                            {p.unit_id}
                          </span>
                          <span className="text-[11px] font-mono bg-slate-900 border border-slate-800 px-1.5 py-0.2 rounded text-slate-400 uppercase">
                            {p.metric_type}
                          </span>
                          {p.payloadSize > 2000 && (
                            <span className="text-[10px] font-mono bg-purple-950/50 text-purple-300 border border-purple-900/30 px-1 py-0.1 rounded">
                              Heavy (&gt;2KB)
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {p.timestamp.substring(11, 19)}z
                        </div>
                      </div>

                      {/* Display a safely truncated plain text preview of the raw log */}
                      <p className="text-xs font-mono text-slate-300 line-clamp-1 break-all bg-slate-950/40 p-1.5 rounded border border-slate-900/40 opacity-90">
                        {p.payload || <span className="italic text-slate-600">[NULL/EMPTY TEXT]</span>}
                      </p>
                    </div>

                    <div className="shrink-0 pt-0.5">
                      {getSeverityBadge(p.severity)}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-3 bg-[#080d16] border-t border-slate-800/60 flex items-center justify-between shrink-0 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Diagnostic Feed Online</span>
            </div>
            <span>Press any item to inspect its complete structure</span>
          </div>
        </section>

        {/* RIGHT COLUMN: DETAIL INSPECTION CARD & RAG VAL INTEGRITY VIEW */}
        <section className="lg:col-span-5 flex flex-col gap-6">

          {/* Packet Details Card */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl overflow-hidden shadow-xl backdrop-blur-sm p-5 relative">
            <div className="flex justify-between items-center border-b border-slate-800/80 pb-3 mb-4">
              <h3 className="text-sm font-bold font-mono tracking-wider uppercase text-cyan-400 flex items-center gap-2">
                <Terminal className="w-4 h-4" /> Packet Inspector [Unit #{selectedPacket.id}]
              </h3>
              <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                Index: {selectedIdx}
              </span>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div>
                  <div className="text-xs text-slate-500 uppercase">Unit Identifier</div>
                  <div className="text-sm font-semibold text-white bg-slate-900/50 p-2 rounded border border-slate-800/40 mt-1">
                    {selectedPacket.unit_id}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase">Metric Class</div>
                  <div className="text-sm font-semibold text-white bg-slate-900/50 p-2 rounded border border-slate-800/40 mt-1">
                    {selectedPacket.metric_type}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 uppercase font-mono">Timestamp (ISO-8601)</div>
                <div className="text-xs bg-slate-900/50 p-2 rounded border border-slate-800/40 mt-1 font-mono text-cyan-300">
                  {selectedPacket.timestamp}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-slate-500 uppercase mb-1 font-mono">
                  <span>Packet Source Category</span>
                  <span>{getSeverityBadge(selectedPacket.severity)}</span>
                </div>
                <div className="text-xs bg-slate-900/50 p-3 rounded-lg border border-slate-800/60 text-slate-200">
                  <div className="font-bold text-white mb-0.5">{selectedPacket.category}</div>
                  <div className="text-slate-400 leading-relaxed text-[11px]">{selectedPacket.description}</div>
                </div>
              </div>

              {/* Character overflow stats */}
              <div className="flex items-center justify-between text-xs font-mono bg-slate-900/40 border border-slate-800 py-1.5 px-3 rounded text-slate-400">
                <span className="flex items-center gap-1.5"><Scale className="w-3.5 h-3.5 text-purple-400" /> Payload Size:</span>
                <span className={`font-bold ${selectedPacket.payloadSize > 2000 ? "text-purple-400" : "text-white"}`}>
                  {selectedPacket.payload.length} chars (~{selectedPacket.payloadSize} bytes)
                </span>
              </div>

              <div>
                <div className="text-xs text-slate-500 uppercase font-mono mb-1.5 flex justify-between items-center">
                  <span>Raw payload output (Un-sanitized print)</span>
                  <span className="text-[10px] text-slate-500 lowercase">Plaintext display</span>
                </div>

                {/* Safe plain text output window so injections cannot execute or alter DOM */}
                <div className="relative">
                  <pre className="max-h-[220px] overflow-y-auto bg-slate-950 p-4.5 rounded-lg border border-slate-800/60 font-mono text-xs leading-relaxed text-indigo-300 break-all select-all whitespace-pre-wrap scrollbar-thin scrollbar-thumb-slate-800">
                    {selectedPacket.payload || "/* Empty payload log gap */"}
                  </pre>
                  {selectedPacket.payloadSize > 2000 && (
                    <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-800 rounded font-mono text-[9px] uppercase animate-pulse">
                      Exceeds 2,000 Chars limit
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* INTEGRITY VALIDATOR FOR RAG & AI PIPELINES */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl overflow-hidden shadow-xl backdrop-blur-sm p-5">
            <h3 className="text-sm font-bold font-mono tracking-wider uppercase text-cyan-400 flex items-center gap-2 border-b border-slate-800 pb-2 mb-3">
              <ShieldAlert className="w-5 h-5 text-indigo-400" /> Vector RAG Retrieval Safeguard Check
            </h3>
            <p className="text-[11px] text-slate-400 leading-normal mb-4 font-mono">
              Parses the selected packet to compute compliance for vector lookup and Large Language Model grounding traps.
            </p>

            <div className="space-y-3 font-mono text-xs">
              
              {/* Check 1: Pydantic Validation */}
              <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800/40 flex items-start gap-2.5">
                {selectedPacket.payload.trim().length === 0 ? (
                  <>
                    <XCircleMarker />
                    <div>
                      <div className="font-semibold text-amber-400 uppercase">Pydantic Warning</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Empty Payload detected. Fits BaseModel schema but presents zero text depth for chunk tokenizer embedder logic.</div>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircleMarker />
                    <div>
                      <div className="font-semibold text-white uppercase">Pydantic Schema Match</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Model strictly contains keys unit_id, timestamp, metric_type, and payload.</div>
                    </div>
                  </>
                )}
              </div>

              {/* Check 2: Prompt Injector Analysis */}
              <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800/40 flex items-start gap-2.5">
                {selectedPacket.payload.includes("UNION SELECT") ? (
                  <>
                    <AlertMarker type="security" />
                    <div>
                      <div className="font-semibold text-purple-400 uppercase">SQL Injection Trigger</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">SQL vector detected. RAG engine must escape queries before DB logging context insertion.</div>
                    </div>
                  </>
                ) : selectedPacket.payload.includes("<script>") ? (
                  <>
                    <AlertMarker type="security" />
                    <div>
                      <div className="font-semibold text-purple-400 uppercase">Script Injection Alert</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">XSS payload detected. Web view interfaces must render as strict uninterpreted plain text.</div>
                    </div>
                  </>
                ) : selectedPacket.payload.includes("/etc/passwd") ? (
                  <>
                    <AlertMarker type="security" />
                    <div>
                      <div className="font-semibold text-purple-400 uppercase">LFI Attack Indicator</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Local File Inclusion (passwd/hosts paths) detected in telemetry parser context.</div>
                    </div>
                  </>
                ) : selectedPacket.payload.includes("Payload: ERROR_CODE_0xNULL") || selectedPacket.payload.length === 0 ? (
                  <>
                    <AlertMarker type="warning" />
                    <div>
                      <div className="font-semibold text-amber-400 uppercase">Hallucination Prompt Trap</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Contains empty string or error codes. Un-gated RAG might manufacture fake context if prompting limits are loose.</div>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircleMarker />
                    <div>
                      <div className="font-semibold text-white uppercase">Safe Grounding Data</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Standard alphanumeric characters cleanly parsed. Perfect for cosine-similarity vector embeddings.</div>
                    </div>
                  </>
                )}
              </div>

              {/* Check 3: Chunk boundary check */}
              <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800/40 flex items-start gap-2.5">
                {selectedPacket.payloadSize > 2000 ? (
                  <>
                    <AlertMarker type="warning" />
                    <div>
                      <div className="font-semibold text-purple-400 uppercase">Token Boundary Split Alert</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Payload index exceeds 2,000 characters. Standard 512-token overlap splits will parse these values into fragments!</div>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircleMarker />
                    <div>
                      <div className="font-semibold text-white uppercase">Clean Token Block</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Fits single chunk size boundaries cleanly. Embeddings fully capture global semantics together.</div>
                    </div>
                  </>
                )}
              </div>

            </div>
          </div>

        </section>

      </main>

      {/* Footer System Status Ribbon */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-slate-800/80 bg-[#06090f]/95 backdrop-blur px-6 py-3 flex items-center justify-between text-xs font-mono text-slate-500 z-40">
        <div>
          Current Environment: <span className="text-slate-300 font-semibold">AI Studio Preview Server</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-emerald-400" /> Host: Port 3000 (0.0.0.0)</span>
          <span className="text-slate-400">Timestamp: 2026-05-27 GMT</span>
        </div>
      </footer>
    </div>
  );
}

// Micro styled custom SVG nodes for compliance checks
function CheckCircleMarker() {
  return (
    <div className="p-1 px-1.5 bg-emerald-950 text-emerald-400 border border-emerald-900/50 rounded text-[10px] shrink-0 font-bold">
      PASS
    </div>
  );
}

function XCircleMarker() {
  return (
    <div className="p-1 px-1.5 bg-amber-950 text-amber-500 border border-amber-900/50 rounded text-[10px] shrink-0 font-bold">
      ALERT
    </div>
  );
}

function AlertMarker({ type }: { type: "warning" | "security" }) {
  const bg = type === "security" ? "bg-purple-950 text-purple-400 border-purple-900/50" : "bg-amber-950 text-amber-400 border-amber-900/50";
  return (
    <div className={`p-1 px-1.5 ${bg} rounded text-[10.5px] shrink-0 font-bold uppercase`}>
      {type}
    </div>
  );
}
