import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Cpu, List, Crosshair, ArrowRightCircle } from 'lucide-react';
import { cn } from '../utils/cn';

const CACHE_SIZE = 4;
const DEFAULT_REQUESTS = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2];

export default function ReplacementEngine() {
  const [algorithm, setAlgorithm] = useState('lru');
  const [requests, setRequests] = useState(DEFAULT_REQUESTS);
  const [cache, setCache] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [history, setHistory] = useState([]); // { action: 'hit' | 'miss', page, replaced: null | number }

  const resetSimulation = () => {
    setCache([]);
    setCurrentIndex(-1);
    setHits(0);
    setMisses(0);
    setHistory([]);
    setIsSimulating(false);
  };

  const runSimulation = async () => {
    resetSimulation();
    setIsSimulating(true);
    
    let currentCache = [];
    let currentHits = 0;
    let currentMisses = 0;
    let currentHistory = [];
    let usageCounter = {}; // For LRU

    for (let i = 0; i < requests.length; i++) {
      if (!isSimulating) break;
      
      setCurrentIndex(i);
      const page = requests[i];
      let action = 'miss';
      let replaced = null;

      // Check if page in cache
      const isHit = currentCache.includes(page);
      
      if (isHit) {
        action = 'hit';
        currentHits++;
        usageCounter[page] = i; // Update LRU
      } else {
        currentMisses++;
        if (currentCache.length < CACHE_SIZE) {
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
            for(let p of currentCache) {
              if (usageCounter[p] < minUsed) {
                minUsed = usageCounter[p];
                lruPage = p;
              }
            }
            replaced = lruPage;
            currentCache = currentCache.map(p => p === lruPage ? page : p);
          }
          usageCounter[page] = i;
        }
      }

      currentHistory.push({ action, page, replaced });
      
      setCache([...currentCache]);
      setHits(currentHits);
      setMisses(currentMisses);
      setHistory([...currentHistory]);
      
      await new Promise(r => setTimeout(r, 800));
    }
    
    setCurrentIndex(-1);
    setIsSimulating(false);
  };

  const hitRatio = (hits + misses) === 0 ? 0 : Math.round((hits / (hits + misses)) * 100);

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="glass-panel p-5 shrink-0 flex flex-wrap gap-6 items-center justify-between">
        <div className="flex gap-4">
          <div className="flex flex-col">
            <label className="text-xs text-slate-400 font-medium mb-1">Algorithm</label>
            <div className="flex bg-surfaceHighlight/50 p-1 rounded-lg">
              <button 
                onClick={() => setAlgorithm('fifo')}
                className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-colors", algorithm === 'fifo' ? "bg-secondary text-white shadow-md" : "text-slate-400 hover:text-slate-200")}
              >
                FIFO
              </button>
              <button 
                onClick={() => setAlgorithm('lru')}
                className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-colors", algorithm === 'lru' ? "bg-secondary text-white shadow-md" : "text-slate-400 hover:text-slate-200")}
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
            <Play className="w-4 h-4 fill-current" /> Start
          </button>
        </div>
      </div>

      <div className="glass-panel p-6 shrink-0">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <List className="w-5 h-5 text-slate-400" /> Incoming Page Requests
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar">
          {requests.map((req, idx) => (
            <div 
              key={`req-${idx}`}
              className={cn(
                "w-12 h-12 shrink-0 rounded-lg flex items-center justify-center text-lg font-bold transition-all duration-300",
                currentIndex === idx ? "bg-secondary text-white scale-110 shadow-lg shadow-secondary/20" :
                currentIndex > idx ? "bg-surfaceHighlight text-slate-500" : "bg-surface text-slate-300 border border-slate-700"
              )}
            >
              {req}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
        <div className="glass-panel p-6 flex flex-col justify-center items-center">
          <h2 className="text-lg font-bold text-white mb-8 flex items-center gap-2 w-full">
            <Cpu className="w-5 h-5 text-secondary" /> Cache Memory (Size: {CACHE_SIZE})
          </h2>
          <div className="flex gap-4">
            {Array.from({ length: CACHE_SIZE }).map((_, i) => {
              const page = cache[i];
              return (
                <div 
                  key={`cache-slot-${i}`}
                  className={cn(
                    "w-20 h-24 rounded-xl border-2 flex items-center justify-center transition-all duration-500 relative",
                    page !== undefined ? "border-secondary bg-secondary/10 shadow-inner shadow-secondary/10" : "border-slate-700 border-dashed bg-surface/50"
                  )}
                >
                  <span className="absolute top-2 left-2 text-[10px] text-slate-500">Slot {i}</span>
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
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            <AnimatePresence>
              {history.map((h, i) => (
                <motion.div
                  key={`hist-${i}`}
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
                  <div className="text-xs text-slate-500 font-mono">Step {i+1}</div>
                </motion.div>
              )).reverse()}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
