import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Database, HardDrive, Table, Plus, Trash2, Search } from 'lucide-react';
import { cn } from '../utils/cn';
import { useSimulation } from '../context/SimulationContext';

export default function PagingEngine() {
  const {
    setPagingConfig, setPagingPageTable: setGlobalPageTable,
    setPagingFrames: setGlobalFrames, setPagingRanOnce
  } = useSimulation();

  // User configurable parameters
  const [pageSize, setPageSize] = useState('');
  const [memorySize, setMemorySize] = useState('');
  const [configApplied, setConfigApplied] = useState(false);
  const [appliedPageSize, setAppliedPageSize] = useState(4);
  const [appliedMemorySize, setAppliedMemorySize] = useState(64);

  // Derived
  const totalFrames = Math.floor(appliedMemorySize / appliedPageSize);

  const [frames, setFrames] = useState(Array(16).fill(null));
  const [pageTable, setPageTable] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);

  // Logical address translation
  const [logicalAddresses, setLogicalAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState('');
  const [translationResults, setTranslationResults] = useState([]);

  const applyConfig = (e) => {
    e.preventDefault();
    const ps = Number(pageSize) || 4;
    const ms = Number(memorySize) || 64;
    if (ps <= 0 || ms <= 0 || ms < ps) return;
    setAppliedPageSize(ps);
    setAppliedMemorySize(ms);
    const tf = Math.floor(ms / ps);
    setFrames(Array(tf).fill(null));
    setPageTable([]);
    setTranslationResults([]);
    setLogicalAddresses([]);
    setConfigApplied(true);

    setPagingConfig({ pageSize: ps, memorySize: ms, totalFrames: tf });
  };

  const addAddress = (e) => {
    e.preventDefault();
    if (newAddress === '' || isNaN(newAddress) || Number(newAddress) < 0) return;
    setLogicalAddresses(prev => [...prev, Number(newAddress)]);
    setNewAddress('');
  };

  const removeAddress = (idx) => {
    if (isSimulating) return;
    setLogicalAddresses(prev => prev.filter((_, i) => i !== idx));
  };

  const resetSimulation = () => {
    setFrames(Array(totalFrames).fill(null));
    setPageTable([]);
    setIsSimulating(false);
    setCurrentStep(-1);
    setTranslationResults([]);
    setGlobalPageTable([]);
    setGlobalFrames([]);
  };

  const runSimulation = async () => {
    if (logicalAddresses.length === 0) return;

    resetSimulation();
    setIsSimulating(true);

    let currentFrames = Array(totalFrames).fill(null);
    let newPageTable = [];
    let results = [];
    let allocatedPages = new Map(); // page number -> frame index

    // Pre-fill a few random frames as OS-occupied to simulate real memory
    const osFrames = Math.min(Math.floor(totalFrames * 0.15), 3);
    for (let i = 0; i < osFrames; i++) {
      let r = Math.floor(Math.random() * totalFrames);
      while (currentFrames[r] !== null) r = (r + 1) % totalFrames;
      currentFrames[r] = { type: 'os', id: 'OS' };
    }
    setFrames([...currentFrames]);
    await new Promise(r => setTimeout(r, 600));

    for (let i = 0; i < logicalAddresses.length; i++) {
      setCurrentStep(i);
      const addr = logicalAddresses[i];
      const pageNum = Math.floor(addr / appliedPageSize);
      const offset = addr % appliedPageSize;

      await new Promise(r => setTimeout(r, 600));

      let frameIdx;
      if (allocatedPages.has(pageNum)) {
        // Page already mapped
        frameIdx = allocatedPages.get(pageNum);
      } else {
        // Find an empty frame
        frameIdx = currentFrames.findIndex(f => f === null);
        if (frameIdx === -1) {
          results.push({
            address: addr, pageNum, offset, frameIdx: null,
            physicalAddress: null, status: 'fault',
            message: `Page ${pageNum}: No free frame available (PAGE FAULT)`
          });
          setTranslationResults([...results]);
          continue;
        }
        currentFrames[frameIdx] = { type: 'file', page: pageNum };
        allocatedPages.set(pageNum, frameIdx);
        newPageTable.push({ page: pageNum, frame: frameIdx });
      }

      const physicalAddress = frameIdx * appliedPageSize + offset;
      results.push({
        address: addr, pageNum, offset, frameIdx,
        physicalAddress, status: 'mapped',
        message: `Addr ${addr} → Page ${pageNum}, Offset ${offset} → Frame ${frameIdx} → Physical ${physicalAddress}`
      });

      setFrames([...currentFrames]);
      setPageTable([...newPageTable]);
      setTranslationResults([...results]);
      setGlobalPageTable([...newPageTable]);
      setGlobalFrames([...currentFrames]);

      await new Promise(r => setTimeout(r, 400));
    }

    setCurrentStep(-1);
    setIsSimulating(false);
    setPagingRanOnce(true);
  };

  return (
    <div className="flex flex-col h-full gap-6 overflow-y-auto custom-scrollbar">
      {/* Configuration Panel */}
      <div className="glass-panel p-5 shrink-0">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Database className="w-5 h-5 text-accent" /> Paging Configuration
        </h2>
        <form onSubmit={applyConfig} className="flex flex-wrap gap-4 items-end">
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">Page Size (KB)</label>
            <input
              type="number"
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value)}
              placeholder={`Current: ${appliedPageSize}`}
              className="bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-accent w-32"
              disabled={isSimulating}
              min="1"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">Physical Memory Size (KB)</label>
            <input
              type="number"
              value={memorySize}
              onChange={(e) => setMemorySize(e.target.value)}
              placeholder={`Current: ${appliedMemorySize}`}
              className="bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-accent w-36"
              disabled={isSimulating}
              min="1"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">Total Frames</label>
            <div className="px-3 py-2 bg-primary/10 border border-primary/20 rounded-lg text-sm font-bold text-primary">
              {totalFrames}
            </div>
          </div>
          <button
            type="submit"
            disabled={isSimulating}
            className="px-4 py-2 bg-accent hover:bg-accent/90 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            Apply Config
          </button>
        </form>
      </div>

      {/* Logical Address Input */}
      <div className="glass-panel p-5 shrink-0">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-secondary" /> Logical Address Sequence
        </h2>
        <form onSubmit={addAddress} className="flex items-end gap-3 mb-4">
          <div className="flex-1 max-w-xs">
            <label className="text-xs text-slate-400 font-medium mb-1 block">Logical Address</label>
            <input
              type="number"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="e.g. 13"
              disabled={isSimulating}
              className="w-full bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-secondary disabled:opacity-50"
              min="0"
            />
          </div>
          <button type="submit" disabled={isSimulating} className="px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
            <Plus className="w-4 h-4" /> Add
          </button>
          <button type="button" onClick={() => { setLogicalAddresses([]); setTranslationResults([]); }} disabled={isSimulating} className="px-4 py-2 bg-surfaceHighlight hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600 disabled:opacity-50">
            Clear
          </button>
        </form>
        {logicalAddresses.length === 0 && <div className="text-slate-500 italic text-sm">No addresses. Add logical addresses to translate.</div>}
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {logicalAddresses.map((addr, idx) => (
              <motion.div
                key={`addr-${idx}-${addr}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative group"
              >
                <div className={cn(
                  "px-3 py-2 rounded-lg text-sm font-bold transition-all",
                  currentStep === idx ? "bg-accent text-white shadow-lg shadow-accent/30 scale-110" :
                  currentStep > idx ? "bg-surfaceHighlight/60 text-slate-500" :
                  "bg-surface border border-slate-700 text-slate-300"
                )}>
                  {addr}
                </div>
                {!isSimulating && (
                  <button
                    onClick={() => removeAddress(idx)}
                    className="absolute -top-2 -right-2 bg-danger text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="glass-panel p-4 shrink-0 flex items-center justify-between">
        <div className="text-sm text-slate-400">
          Page Size: <span className="text-white font-bold">{appliedPageSize} KB</span> | Memory: <span className="text-white font-bold">{appliedMemorySize} KB</span> | Frames: <span className="text-white font-bold">{totalFrames}</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={resetSimulation}
            disabled={isSimulating}
            className="px-4 py-2 bg-surfaceHighlight hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600 flex items-center gap-2 disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button
            onClick={runSimulation}
            disabled={isSimulating || logicalAddresses.length === 0}
            className="px-6 py-2 bg-accent hover:bg-accent/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-accent/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 fill-current" /> Translate & Map
          </button>
        </div>
      </div>

      {/* Visualization */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[400px]">
        {/* Logical Pages */}
        <div className="glass-panel p-6 flex flex-col overflow-y-auto custom-scrollbar">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-accent" /> Logical Pages
          </h2>
          {logicalAddresses.length === 0 && <div className="text-slate-500 italic text-center mt-8">Add addresses above</div>}
          <div className="flex flex-col gap-2 w-full">
            {[...new Set(logicalAddresses.map(a => Math.floor(a / appliedPageSize)))].map((p) => (
              <motion.div
                key={`page-${p}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "p-3 rounded-lg border flex justify-between items-center transition-all duration-300",
                  pageTable.find(pt => pt.page === p)
                    ? "bg-accent/20 border-accent/40 text-accent"
                    : "bg-surface border-slate-700 text-slate-400"
                )}
              >
                <span className="font-semibold text-sm">Page {p}</span>
                <span className="text-xs opacity-70">0x{p.toString(16).padStart(4, '0')}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Page Table */}
        <div className="glass-panel p-6 flex flex-col">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Table className="w-5 h-5 text-secondary" /> Page Table
          </h2>
          <div className="flex-1 bg-surfaceHighlight/30 rounded-xl border border-slate-700/50 overflow-hidden flex flex-col">
            <div className="grid grid-cols-2 bg-surface p-3 border-b border-slate-700/50">
              <div className="text-xs font-bold text-slate-400 text-center">PAGE NO.</div>
              <div className="text-xs font-bold text-slate-400 text-center">FRAME NO.</div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {pageTable.length === 0 && <div className="text-slate-500 text-sm text-center py-4 italic">Run simulation to populate</div>}
              <AnimatePresence>
                {pageTable.map((entry, idx) => (
                  <motion.div
                    key={`pt-${idx}`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-2 bg-surfaceHighlight/50 rounded-lg p-2"
                  >
                    <div className="text-sm font-medium text-slate-200 text-center">{entry.page}</div>
                    <div className="text-sm font-bold text-secondary text-center">{entry.frame}</div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Physical Memory (Frames) */}
        <div className="glass-panel p-6 flex flex-col overflow-y-auto custom-scrollbar">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-primary" /> Physical Memory ({totalFrames} Frames)
          </h2>
          <div className="grid grid-cols-2 gap-3 w-full">
            {frames.map((frame, i) => (
              <div
                key={`frame-${i}`}
                className={cn(
                  "relative aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-500",
                  frame === null ? "border-slate-700 border-dashed bg-surface/30" :
                  frame.type === 'os' ? "border-danger/30 bg-danger/10" : "border-primary/40 bg-primary/20 shadow-inner shadow-primary/10"
                )}
              >
                <span className="absolute top-2 left-2 text-[10px] font-bold text-slate-500">F{i}</span>
                {frame !== null && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={cn(
                      "text-lg font-bold",
                      frame.type === 'os' ? "text-danger" : "text-primary"
                    )}
                  >
                    {frame.type === 'os' ? 'OS' : `P${frame.page}`}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Translation Results */}
      {translationResults.length > 0 && (
        <div className="glass-panel p-6 shrink-0">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Search className="w-5 h-5 text-accent" /> Address Translation Results
          </h2>
          <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
            <AnimatePresence>
              {translationResults.map((r, i) => (
                <motion.div
                  key={`res-${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "p-3 rounded-lg border text-sm font-mono",
                    r.status === 'mapped' ? "bg-success/10 border-success/30 text-success" : "bg-danger/10 border-danger/30 text-danger"
                  )}
                >
                  {r.message}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
