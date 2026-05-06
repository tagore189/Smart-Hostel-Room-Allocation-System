import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Database, HardDrive, ArrowRight, Table } from 'lucide-react';
import { cn } from '../utils/cn';

const PAGE_SIZE = 4; // 4KB per page
const TOTAL_FRAMES = 16;

export default function PagingEngine() {
  const [fileSize, setFileSize] = useState(20); // MB
  const [frames, setFrames] = useState(Array(TOTAL_FRAMES).fill(null));
  const [pageTable, setPageTable] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);

  const totalPages = Math.ceil(fileSize / PAGE_SIZE);

  const resetSimulation = () => {
    setFrames(Array(TOTAL_FRAMES).fill(null));
    setPageTable([]);
    setIsSimulating(false);
    setCurrentStep(-1);
  };

  const runSimulation = async () => {
    setIsSimulating(true);
    setPageTable([]);
    setCurrentStep(-1);
    
    let currentFrames = [...frames];
    let newPageTable = [];

    // Pre-fill some random frames to simulate existing memory
    for (let i = 0; i < 5; i++) {
      let r = Math.floor(Math.random() * TOTAL_FRAMES);
      if (!currentFrames[r]) currentFrames[r] = { type: 'os', id: 'OS' };
    }
    setFrames([...currentFrames]);
    await new Promise(r => setTimeout(r, 800));

    for (let i = 0; i < totalPages; i++) {
      if (newPageTable.length >= TOTAL_FRAMES) break; // Out of memory
      
      setCurrentStep(i);
      
      // Find empty frame
      let frameIndices = currentFrames.map((f, idx) => f === null ? idx : -1).filter(idx => idx !== -1);
      if (frameIndices.length === 0) break; // No free frames
      
      // Pick random free frame
      let targetFrame = frameIndices[Math.floor(Math.random() * frameIndices.length)];
      
      currentFrames[targetFrame] = { type: 'file', page: i };
      newPageTable.push({ page: i, frame: targetFrame });
      
      setFrames([...currentFrames]);
      setPageTable([...newPageTable]);
      
      await new Promise(r => setTimeout(r, 600));
    }
    
    setCurrentStep(-1);
    setIsSimulating(false);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="glass-panel p-5 shrink-0 flex flex-wrap gap-6 items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">File Size (KB)</label>
            <input 
              type="number" 
              value={fileSize} 
              onChange={(e) => setFileSize(Number(e.target.value))}
              className="bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-primary w-24"
              min="1" max="64"
              disabled={isSimulating}
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">Page Size</label>
            <div className="px-3 py-1.5 bg-surfaceHighlight/50 border border-slate-700 rounded-lg text-sm font-medium text-slate-300">
              {PAGE_SIZE} KB
            </div>
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">Total Pages</label>
            <div className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-lg text-sm font-bold text-primary">
              {totalPages}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={resetSimulation}
            disabled={isSimulating}
            className="px-4 py-2 bg-surfaceHighlight hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600 flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button 
            onClick={runSimulation}
            disabled={isSimulating}
            className="px-6 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-secondary/20 flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Map Pages
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        <div className="glass-panel p-6 flex flex-col items-center overflow-y-auto">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2 self-start">
            <Database className="w-5 h-5 text-accent" /> Logical Memory (Pages)
          </h2>
          <div className="flex flex-col gap-2 w-full max-w-xs">
            {Array.from({ length: totalPages }).map((_, i) => (
              <motion.div 
                key={`page-${i}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "p-3 rounded-lg border flex justify-between items-center transition-all duration-300",
                  currentStep === i ? "bg-accent text-white scale-105 border-accent shadow-lg shadow-accent/20" : 
                  pageTable.find(p => p.page === i) ? "bg-accent/20 border-accent/40 text-accent" : "bg-surface border-slate-700 text-slate-400"
                )}
              >
                <span className="font-semibold text-sm">Page {i}</span>
                <span className="text-xs opacity-70">0x{i.toString(16).padStart(4, '0')}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Table className="w-5 h-5 text-secondary" /> Page Table
          </h2>
          <div className="flex-1 bg-surfaceHighlight/30 rounded-xl border border-slate-700/50 overflow-hidden flex flex-col">
            <div className="grid grid-cols-2 bg-surface p-3 border-b border-slate-700/50">
              <div className="text-xs font-bold text-slate-400 text-center">PAGE NO.</div>
              <div className="text-xs font-bold text-slate-400 text-center">FRAME NO.</div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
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

        <div className="glass-panel p-6 flex flex-col overflow-y-auto">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-primary" /> Physical Memory (Frames)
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
    </div>
  );
}
