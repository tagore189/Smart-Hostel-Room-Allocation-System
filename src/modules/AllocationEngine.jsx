import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Plus, Server, FileText, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../utils/cn';

const INITIAL_SERVERS = [
  { id: 1, capacity: 100, used: 0, blocks: [] },
  { id: 2, capacity: 500, used: 0, blocks: [] },
  { id: 3, capacity: 200, used: 0, blocks: [] },
  { id: 4, capacity: 300, used: 0, blocks: [] },
  { id: 5, capacity: 600, used: 0, blocks: [] },
];

const INITIAL_FILES = [
  { id: 1, name: 'video_render.mp4', size: 212, status: 'pending', serverId: null },
  { id: 2, name: 'database_dump.sql', size: 417, status: 'pending', serverId: null },
  { id: 3, name: 'assets_pack.zip', size: 112, status: 'pending', serverId: null },
  { id: 4, name: 'user_logs.csv', size: 426, status: 'pending', serverId: null },
];

export default function AllocationEngine() {
  const [algorithm, setAlgorithm] = useState('first-fit');
  const [servers, setServers] = useState(INITIAL_SERVERS);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [isSimulating, setIsSimulating] = useState(false);
  const [stepSpeed, setStepSpeed] = useState(1000);
  const [logs, setLogs] = useState([]);

  const addLog = (msg, type = 'info') => {
    setLogs(prev => [{ id: Date.now(), msg, type }, ...prev].slice(0, 10));
  };

  const resetSimulation = () => {
    setServers(INITIAL_SERVERS.map(s => ({ ...s, used: 0, blocks: [] })));
    setFiles(INITIAL_FILES.map(f => ({ ...f, status: 'pending', serverId: null })));
    setLogs([]);
    setIsSimulating(false);
  };

  const runSimulation = async () => {
    setIsSimulating(true);
    addLog(`Starting ${algorithm === 'first-fit' ? 'First Fit' : 'Best Fit'} allocation simulation...`);
    
    let currentServers = JSON.parse(JSON.stringify(servers));
    let currentFiles = JSON.parse(JSON.stringify(files));

    for (let i = 0; i < currentFiles.length; i++) {
      if (!isSimulating) break; // Allow stopping
      const file = currentFiles[i];
      if (file.status !== 'pending') continue;

      addLog(`Attempting to allocate ${file.name} (${file.size}MB)...`, 'info');
      await new Promise(resolve => setTimeout(resolve, stepSpeed));

      let allocatedServerIndex = -1;

      if (algorithm === 'first-fit') {
        allocatedServerIndex = currentServers.findIndex(s => (s.capacity - s.used) >= file.size);
      } else if (algorithm === 'best-fit') {
        let bestDiff = Infinity;
        for (let j = 0; j < currentServers.length; j++) {
          const s = currentServers[j];
          const remaining = s.capacity - s.used;
          if (remaining >= file.size && remaining - file.size < bestDiff) {
            bestDiff = remaining - file.size;
            allocatedServerIndex = j;
          }
        }
      }

      if (allocatedServerIndex !== -1) {
        currentServers[allocatedServerIndex].used += file.size;
        currentServers[allocatedServerIndex].blocks.push({ ...file });
        currentFiles[i].status = 'allocated';
        currentFiles[i].serverId = currentServers[allocatedServerIndex].id;
        addLog(`Successfully allocated ${file.name} to Server ${currentServers[allocatedServerIndex].id}`, 'success');
      } else {
        currentFiles[i].status = 'failed';
        addLog(`Failed to allocate ${file.name} - Not enough continuous space.`, 'error');
      }

      setServers([...currentServers]);
      setFiles([...currentFiles]);
      await new Promise(resolve => setTimeout(resolve, stepSpeed));
    }
    
    setIsSimulating(false);
    addLog('Simulation complete.', 'info');
  };

  const calculateFragmentation = () => {
    const totalFree = servers.reduce((acc, s) => acc + (s.capacity - s.used), 0);
    const maxFreeBlock = Math.max(...servers.map(s => s.capacity - s.used), 0);
    return totalFree > 0 ? totalFree - maxFreeBlock : 0;
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 shrink-0">
        <div className="glass-panel p-5 lg:col-span-2 flex items-center justify-between">
          <div className="flex gap-4">
            <div className="flex flex-col">
              <label className="text-xs text-slate-400 font-medium mb-1">Algorithm</label>
              <div className="flex bg-surfaceHighlight/50 p-1 rounded-lg">
                <button 
                  onClick={() => setAlgorithm('first-fit')}
                  className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-colors", algorithm === 'first-fit' ? "bg-primary text-white shadow-md" : "text-slate-400 hover:text-slate-200")}
                >
                  First Fit
                </button>
                <button 
                  onClick={() => setAlgorithm('best-fit')}
                  className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-colors", algorithm === 'best-fit' ? "bg-primary text-white shadow-md" : "text-slate-400 hover:text-slate-200")}
                >
                  Best Fit
                </button>
              </div>
            </div>
            <div className="flex flex-col">
              <label className="text-xs text-slate-400 font-medium mb-1">Speed</label>
              <select 
                value={stepSpeed} 
                onChange={(e) => setStepSpeed(Number(e.target.value))}
                className="bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-primary"
              >
                <option value={2000}>Slow</option>
                <option value={1000}>Normal</option>
                <option value={500}>Fast</option>
              </select>
            </div>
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
              disabled={isSimulating || files.every(f => f.status !== 'pending')}
              className="px-6 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4 fill-current" /> Start
            </button>
          </div>
        </div>

        <div className="glass-panel p-5 flex flex-col justify-center">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-xs text-slate-400 font-medium mb-1">External Fragmentation</p>
              <p className="text-2xl font-bold text-white">{calculateFragmentation()} MB</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 font-medium mb-1">Storage Efficiency</p>
              <p className="text-xl font-bold text-success">
                {Math.round((servers.reduce((a, s) => a + s.used, 0) / servers.reduce((a, s) => a + s.capacity, 0)) * 100 || 0)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col overflow-y-auto">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Server className="w-5 h-5 text-primary" /> Server Nodes (Memory Blocks)
          </h2>
          <div className="flex-1 flex flex-col gap-4">
            <AnimatePresence>
              {servers.map((server) => (
                <motion.div 
                  key={server.id}
                  layout
                  className="bg-surfaceHighlight/30 border border-slate-700/50 rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-200">Server Node {server.id}</span>
                    <span className="text-sm font-medium text-slate-400">
                      {server.used}MB / {server.capacity}MB Used
                    </span>
                  </div>
                  <div className="h-10 bg-slate-800 rounded-lg overflow-hidden flex relative border border-slate-700 shadow-inner">
                    {server.blocks.map((block, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: `${(block.size / server.capacity) * 100}%`, opacity: 1 }}
                        className={cn(
                          "h-full border-r border-slate-800 flex items-center justify-center overflow-hidden transition-all duration-500",
                          "bg-primary text-white text-xs font-bold whitespace-nowrap"
                        )}
                        title={block.name}
                      >
                        {block.size > (server.capacity * 0.1) ? block.size : ''}
                      </motion.div>
                    ))}
                    {server.capacity > server.used && (
                      <div className="flex-1 h-full bg-slate-800/50 flex items-center px-2 text-xs text-slate-500 pattern-diagonal-lines pattern-slate-700 pattern-bg-transparent pattern-size-2 pattern-opacity-40">
                        {server.capacity - server.used}MB Free
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-col gap-6 h-full">
          <div className="glass-panel p-6 flex-1 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-secondary" /> Incoming Files
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              <AnimatePresence>
                {files.map((file) => (
                  <motion.div 
                    key={file.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "p-3 rounded-lg border flex justify-between items-center transition-colors",
                      file.status === 'pending' ? 'bg-surface border-slate-700' :
                      file.status === 'allocated' ? 'bg-success/10 border-success/30' :
                      'bg-danger/10 border-danger/30'
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-200 truncate max-w-[150px]">{file.name}</span>
                      <span className="text-xs text-slate-400">{file.size} MB</span>
                    </div>
                    <div>
                      {file.status === 'pending' && <span className="w-2 h-2 rounded-full bg-warning inline-block" />}
                      {file.status === 'allocated' && <CheckCircle2 className="w-5 h-5 text-success" />}
                      {file.status === 'failed' && <XCircle className="w-5 h-5 text-danger" />}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="glass-panel p-4 h-48 flex flex-col shrink-0">
            <h3 className="text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Simulation Log</h3>
            <div className="flex-1 overflow-y-auto font-mono text-xs space-y-1 pr-2">
              <AnimatePresence>
                {logs.map((log) => (
                  <motion.div 
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "py-1 border-b border-slate-800/50",
                      log.type === 'error' ? 'text-danger' : 
                      log.type === 'success' ? 'text-success' : 'text-slate-400'
                    )}
                  >
                    <span className="text-slate-600 mr-2">[{new Date(log.id).toLocaleTimeString([], {hour12: false, second: '2-digit'})}]</span>
                    {log.msg}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
