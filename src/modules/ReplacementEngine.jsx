import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Cpu, List, Crosshair, ArrowRightCircle, Plus, Trash2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { useSimulation } from '../context/SimulationContext';

export default function ReplacementEngine() {
  const { setCacheHits, setCacheMisses, setReplacementFaultsTrend, setReplacementAlgorithmUsed, setReplacementRanOnce, setReplacementHistory } = useSimulation();

  const [algorithm, setAlgorithm] = useState('lru');
  const [requests, setRequests] = useState([]);
  const [cacheSize, setCacheSize] = useState(4);
  const [cache, setCache] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [hits, setLocalHits] = useState(0);
  const [misses, setLocalMisses] = useState(0);
  const [history, setHistory] = useState([]);
  const [validationError, setValidationError] = useState('');

  // Refs for simulation control — avoids stale closure issues
  const simulatingRef = useRef(false);
  const pausedRef = useRef(false);
  const pauseResolverRef = useRef(null);

  // Inputs
  const [newRequest, setNewRequest] = useState('');
  const [newCacheSize, setNewCacheSize] = useState('');

  const handleAddRequest = (e) => {
    e.preventDefault();
    setValidationError('');
    if (newRequest === '' || isNaN(newRequest)) {
      setValidationError('Please enter a valid page number.');
      return;
    }
    setRequests(prev => [...prev, Number(newRequest)]);
    setNewRequest('');
  };

  const handleSetCacheSize = (e) => {
    e.preventDefault();
    setValidationError('');
    if (newCacheSize === '' || isNaN(newCacheSize) || Number(newCacheSize) <= 0) {
      setValidationError('Cache size must be a positive number.');
      return;
    }
    setCacheSize(Number(newCacheSize));
    setNewCacheSize('');
    resetSimulation();
  };

  const removeRequest = (index) => {
    if (isSimulating) return;
    setRequests(prev => prev.filter((_, i) => i !== index));
  };

  const clearRequests = () => {
    if (isSimulating) return;
    setRequests([]);
    resetSimulation();
  };

  const resetSimulation = useCallback(() => {
    // Stop any running simulation
    simulatingRef.current = false;
    pausedRef.current = false;
    // If paused, resolve the pause promise so the loop can exit
    if (pauseResolverRef.current) {
      pauseResolverRef.current();
      pauseResolverRef.current = null;
    }

    setCache([]);
    setCurrentIndex(-1);
    setLocalHits(0);
    setLocalMisses(0);
    setHistory([]);
    setIsSimulating(false);
    setIsPaused(false);
    setValidationError('');
    
    // Update global context
    setCacheHits(0);
    setCacheMisses(0);
    setReplacementFaultsTrend([]);
  }, [setCacheHits, setCacheMisses, setReplacementFaultsTrend]);

  // Wait helper that respects pause and cancel
  const waitStep = useCallback((ms) => {
    return new Promise((resolve) => {
      const timeout = setTimeout(async () => {
        // After the delay, check if we're paused
        while (pausedRef.current && simulatingRef.current) {
          await new Promise((r) => { pauseResolverRef.current = r; });
        }
        resolve();
      }, ms);

      // If simulation is cancelled during wait, resolve immediately
      const checkCancel = setInterval(() => {
        if (!simulatingRef.current) {
          clearTimeout(timeout);
          clearInterval(checkCancel);
          resolve();
        }
      }, 50);
    });
  }, []);

  const togglePause = useCallback(() => {
    if (!simulatingRef.current) return;

    if (pausedRef.current) {
      // Resume
      pausedRef.current = false;
      setIsPaused(false);
      if (pauseResolverRef.current) {
        pauseResolverRef.current();
        pauseResolverRef.current = null;
      }
    } else {
      // Pause
      pausedRef.current = true;
      setIsPaused(true);
    }
  }, []);

  const runSimulation = async () => {
    if (requests.length === 0) {
      setValidationError('Add at least one page request before starting.');
      return;
    }
    if (cacheSize <= 0) {
      setValidationError('Set a valid cache size first.');
      return;
    }

    // Reset state before starting
    setCache([]);
    setCurrentIndex(-1);
    setLocalHits(0);
    setLocalMisses(0);
    setHistory([]);
    setCacheHits(0);
    setCacheMisses(0);
    setReplacementFaultsTrend([]);
    setValidationError('');

    // Set refs BEFORE any await
    simulatingRef.current = true;
    pausedRef.current = false;
    setIsSimulating(true);
    setIsPaused(false);
    
    let currentCache = [];
    let currentHits = 0;
    let currentMisses = 0;
    let currentHistory = [];
    let usageCounter = {}; // For LRU
    let trend = [];

    for (let i = 0; i < requests.length; i++) {
      // Check cancellation via ref (not stale state)
      if (!simulatingRef.current) break;
      
      setCurrentIndex(i);
      const page = requests[i];
      let action = 'miss';
      let replaced = null;

      // Check if page in cache
      const isHit = currentCache.includes(page);
      
      if (isHit) {
        action = 'hit';
        currentHits++;
        usageCounter[page] = i; // Update LRU timestamp
      } else {
        currentMisses++;
        if (currentCache.length < cacheSize) {
          currentCache.push(page);
          usageCounter[page] = i;
        } else {
          // Replacement needed
          if (algorithm === 'fifo') {
            replaced = currentCache.shift();
            currentCache.push(page);
          } else if (algorithm === 'lru') {
            // Find least recently used
            let lruPage = currentCache[0];
            let minUsed = usageCounter[lruPage];
            for (let p of currentCache) {
              if (usageCounter[p] < minUsed) {
                minUsed = usageCounter[p];
                lruPage = p;
              }
            }
            replaced = lruPage;
            currentCache = currentCache.map(p => p === lruPage ? page : p);
            delete usageCounter[lruPage];
          }
          usageCounter[page] = i;
        }
      }

      currentHistory.push({ action, page, replaced });
      trend.push({
        time: `Step ${i + 1}`,
        faults: currentMisses,
        hits: currentHits,
        algorithm: algorithm.toUpperCase(),
      });
      
      // Update React state for live visualization
      setCache([...currentCache]);
      setLocalHits(currentHits);
      setLocalMisses(currentMisses);
      setHistory([...currentHistory]);
      
      // Update global context for live analytics
      setCacheHits(currentHits);
      setCacheMisses(currentMisses);
      setReplacementFaultsTrend([...trend]);
      
      // Wait with pause/cancel support
      await waitStep(800);

      // Check cancellation again after wait
      if (!simulatingRef.current) break;
    }
    
    // Finalize
    if (simulatingRef.current) {
      setCurrentIndex(-1);
      setReplacementAlgorithmUsed(algorithm);
      setReplacementRanOnce(true);
      setReplacementHistory([...currentHistory]);
    }

    simulatingRef.current = false;
    pausedRef.current = false;
    setIsSimulating(false);
    setIsPaused(false);
  };

  const hitRatio = (hits + misses) === 0 ? 0 : Math.round((hits / (hits + misses)) * 100);

  return (
    <div className="flex flex-col h-full gap-6 overflow-y-auto custom-scrollbar">
      {/* Top Controls */}
      <div className="glass-panel p-5 shrink-0 flex flex-wrap gap-6 items-center justify-between">
        <div className="flex gap-4">
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">Algorithm</label>
            <div className="flex bg-surfaceHighlight/50 p-1 rounded-lg">
              <button 
                onClick={() => setAlgorithm('fifo')}
                disabled={isSimulating}
                className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50", algorithm === 'fifo' ? "bg-secondary text-white shadow-md" : "text-slate-400 hover:text-slate-200")}
              >
                FIFO
              </button>
              <button 
                onClick={() => setAlgorithm('lru')}
                disabled={isSimulating}
                className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50", algorithm === 'lru' ? "bg-secondary text-white shadow-md" : "text-slate-400 hover:text-slate-200")}
              >
                LRU
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-6 items-center">
          <div className="text-center px-4 border-r border-slate-700">
            <div className="text-xs text-slate-400 mb-1">Cache Hits</div>
            <div className="text-xl font-bold text-success">{hits}</div>
          </div>
          <div className="text-center px-4 border-r border-slate-700">
            <div className="text-xs text-slate-400 mb-1">Cache Misses (Faults)</div>
            <div className="text-xl font-bold text-danger">{misses}</div>
          </div>
          <div className="text-center pl-4">
            <div className="text-xs text-slate-400 mb-1">Hit Ratio</div>
            <div className="text-xl font-bold text-white">{hitRatio}%</div>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={resetSimulation}
            className="px-4 py-2 bg-surfaceHighlight hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600 flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          {isSimulating ? (
            <button 
              onClick={togglePause}
              className={cn(
                "px-6 py-2 text-white text-sm font-medium rounded-lg transition-colors shadow-lg flex items-center gap-2",
                isPaused 
                  ? "bg-success hover:bg-success/90 shadow-success/20" 
                  : "bg-warning hover:bg-warning/90 shadow-warning/20"
              )}
            >
              {isPaused ? <><Play className="w-4 h-4 fill-current" /> Resume</> : <><Pause className="w-4 h-4" /> Pause</>}
            </button>
          ) : (
            <button 
              onClick={runSimulation}
              disabled={requests.length === 0}
              className="px-6 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-secondary/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4 fill-current" /> Start
            </button>
          )}
        </div>
      </div>

      {/* Validation Error */}
      <AnimatePresence>
        {validationError && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-danger/10 border border-danger/30 text-danger rounded-lg px-4 py-3 text-sm font-medium shrink-0"
          >
            ⚠ {validationError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 shrink-0">
        <form onSubmit={handleSetCacheSize} className="glass-panel p-5 flex items-end gap-3">
          <div className="flex-1">
            <label className="text-xs text-slate-400 font-medium mb-1 block">Frame Count (Cache Size)</label>
            <input 
              type="number"
              value={newCacheSize}
              onChange={(e) => setNewCacheSize(e.target.value)}
              placeholder={`Current: ${cacheSize}`}
              disabled={isSimulating}
              className="w-full bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-secondary disabled:opacity-50"
            />
          </div>
          <button type="submit" disabled={isSimulating} className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
             Set
          </button>
        </form>

        <form onSubmit={handleAddRequest} className="glass-panel p-5 flex items-end gap-3">
          <div className="flex-1">
            <label className="text-xs text-slate-400 font-medium mb-1 block">Add Page Request</label>
            <input 
              type="number"
              value={newRequest}
              onChange={(e) => setNewRequest(e.target.value)}
              placeholder="e.g. 7"
              disabled={isSimulating}
              className="w-full bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-secondary disabled:opacity-50"
            />
          </div>
          <button type="submit" disabled={isSimulating} className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
            <Plus className="w-4 h-4" /> Add
          </button>
          <button type="button" onClick={clearRequests} disabled={isSimulating} className="px-4 py-2 bg-surfaceHighlight hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 border border-slate-600 disabled:opacity-50">
             Clear All
          </button>
        </form>
      </div>

      <div className="glass-panel p-6 shrink-0">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <List className="w-5 h-5 text-slate-400" /> Incoming Page Requests Sequence
        </h2>
        {requests.length === 0 && <div className="text-slate-500 italic">No requests. Add some above.</div>}
        <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar">
          <AnimatePresence>
            {requests.map((req, idx) => (
              <motion.div 
                key={`req-${idx}-${req}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, width: 0, margin: 0 }}
                className="relative group"
              >
                <div 
                  className={cn(
                    "w-12 h-12 shrink-0 rounded-lg flex items-center justify-center text-lg font-bold transition-all duration-300",
                    currentIndex === idx ? "bg-secondary text-white scale-110 shadow-lg shadow-secondary/20" :
                    currentIndex > idx ? "bg-surfaceHighlight text-slate-500" : "bg-surface text-slate-300 border border-slate-700"
                  )}
                >
                  {req}
                </div>
                {!isSimulating && (
                  <button 
                    onClick={() => removeRequest(idx)}
                    className="absolute -top-2 -right-2 bg-danger text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[350px]">
        <div className="glass-panel p-6 flex flex-col justify-center items-center">
          <h2 className="text-lg font-bold text-white mb-8 flex items-center gap-2 w-full">
            <Cpu className="w-5 h-5 text-secondary" /> Cache Memory (Frames: {cacheSize})
          </h2>
          {!isSimulating && history.length === 0 && (
            <div className="text-slate-500 italic text-sm mb-6">Cache is empty. Run a simulation to see frames fill up.</div>
          )}
          <div className="flex flex-wrap justify-center gap-4">
            {Array.from({ length: cacheSize }).map((_, i) => {
              const page = cache[i];
              return (
                <div 
                  key={`cache-slot-${i}`}
                  className={cn(
                    "w-20 h-24 rounded-xl border-2 flex items-center justify-center transition-all duration-500 relative",
                    page !== undefined ? "border-secondary bg-secondary/10 shadow-inner shadow-secondary/10" : "border-slate-700 border-dashed bg-surface/50"
                  )}
                >
                  <span className="absolute top-2 left-2 text-[10px] text-slate-500">Frame {i}</span>
                  <AnimatePresence mode="wait">
                    {page !== undefined && (
                      <motion.div
                        key={page}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="text-3xl font-bold text-white"
                      >
                        {page}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Crosshair className="w-5 h-5 text-accent" /> Action History
          </h2>
          {history.length === 0 && (
            <div className="flex-1 flex items-center justify-center text-slate-500 italic text-sm">
              No history yet. Start a simulation to see step-by-step results.
            </div>
          )}
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            <AnimatePresence>
              {[...history].reverse().map((h, i) => (
                <motion.div
                  key={`hist-${history.length - 1 - i}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "p-3 rounded-lg border flex items-center justify-between",
                    h.action === 'hit' ? "bg-success/10 border-success/30" : "bg-danger/10 border-danger/30"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold text-white",
                      h.action === 'hit' ? "bg-success" : "bg-danger"
                    )}>
                      {h.page}
                    </div>
                    <div>
                      <div className={cn("font-bold", h.action === 'hit' ? "text-success" : "text-danger")}>
                        CACHE {h.action.toUpperCase()}
                      </div>
                      {h.replaced !== null && (
                        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          Replaced <ArrowRightCircle className="w-3 h-3" /> {h.replaced}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 font-mono">Step {history.length - i}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
