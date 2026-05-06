import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Plus, Server, FileText, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { useSimulation } from '../context/SimulationContext';

export default function AllocationEngine() {
  const { 
    allocationServers: servers, setAllocationServers: setServers, 
    allocationFiles: files, setAllocationFiles: setFiles,
    setAllocationAlgorithmUsed, setAllocationRanOnce
  } = useSimulation();

  const [algorithm, setAlgorithm] = useState('first-fit');
  const [isSimulating, setIsSimulating] = useState(false);
  const [stepSpeed, setStepSpeed] = useState(1000);
  const [logs, setLogs] = useState([]);
  const simulatingRef = useRef(false);

  // Form states
  const [newServerCap, setNewServerCap] = useState('');
  const [newFileName, setNewFileName] = useState('');
  const [newFileSize, setNewFileSize] = useState('');

  const addLog = (msg, type = 'info') => {
    setLogs(prev => [{ id: Date.now() + Math.random(), msg, type }, ...prev].slice(0, 30));
  };

  const handleAddServer = (e) => {
    e.preventDefault();
    if (!newServerCap || isNaN(newServerCap) || Number(newServerCap) <= 0) return;
    const nextId = servers.length > 0 ? Math.max(...servers.map(s => s.id)) + 1 : 1;
    setServers(prev => [...prev, { id: nextId, capacity: Number(newServerCap), used: 0, blocks: [] }]);
    setNewServerCap('');
  };

  const handleAddFile = (e) => {
    e.preventDefault();
    if (!newFileSize || isNaN(newFileSize) || Number(newFileSize) <= 0 || !newFileName.trim()) return;
    const nextId = files.length > 0 ? Math.max(...files.map(f => f.id)) + 1 : 1;
    setFiles(prev => [...prev, { id: nextId, name: newFileName, size: Number(newFileSize), status: 'pending', serverId: null }]);
    setNewFileName('');
    setNewFileSize('');
  };

  const removeServer = (id) => {
    if(isSimulating) return;
    setServers(prev => prev.filter(s => s.id !== id));
  };

  const removeFile = (id) => {
    if(isSimulating) return;
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const resetSimulation = () => {
    simulatingRef.current = false;
    setServers(prev => prev.map(s => ({ ...s, used: 0, blocks: [] })));
    setFiles(prev => prev.map(f => ({ ...f, status: 'pending', serverId: null })));
    setLogs([]);
    setIsSimulating(false);
  };

  const runSimulation = async () => {
    if (servers.length === 0 || files.length === 0) {
      addLog('Cannot simulate without servers and files.', 'error');
      return;
    }
    
    simulatingRef.current = true;
    setIsSimulating(true);
    addLog(`Starting ${algorithm === 'first-fit' ? 'First Fit' : 'Best Fit'} allocation simulation...`);
    
    let currentServers = JSON.parse(JSON.stringify(servers));
    let currentFiles = JSON.parse(JSON.stringify(files));

    for (let i = 0; i < currentFiles.length; i++) {
      if (!simulatingRef.current) break;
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
    
    simulatingRef.current = false;
    setIsSimulating(false);
    setAllocationAlgorithmUsed(algorithm);
    setAllocationRanOnce(true);
    addLog('Simulation complete.', 'info');
  };

  const calculateFragmentation = () => {
    const totalFree = servers.reduce((acc, s) => acc + (s.capacity - s.used), 0);
    const maxFreeBlock = Math.max(...servers.map(s => s.capacity - s.used), 0);
    return totalFree > 0 ? totalFree - maxFreeBlock : 0;
  };

  return (
    <div className="flex flex-col h-full gap-6 overflow-y-auto custom-scrollbar">
      {/* Top Controls */}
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
              disabled={isSimulating || files.every(f => f.status !== 'pending') || servers.length === 0}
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
                {servers.reduce((a, s) => a + s.capacity, 0) > 0 
                  ? Math.round((servers.reduce((a, s) => a + s.used, 0) / servers.reduce((a, s) => a + s.capacity, 0)) * 100)
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Inputs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 shrink-0">
        <form onSubmit={handleAddServer} className="glass-panel p-5 flex items-end gap-3">
          <div className="flex-1">
            <label className="text-xs text-slate-400 font-medium mb-1 block">New Server Capacity (MB)</label>
            <input 
              type="number"
              value={newServerCap}
              onChange={(e) => setNewServerCap(e.target.value)}
              placeholder="e.g. 500"
              disabled={isSimulating}
              className="w-full bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary disabled:opacity-50"
            />
          </div>
          <button type="submit" disabled={isSimulating} className="px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
            <Plus className="w-4 h-4" /> Add Server
          </button>
        </form>

        <form onSubmit={handleAddFile} className="glass-panel p-5 flex items-end gap-3">
          <div className="flex-1">
            <label className="text-xs text-slate-400 font-medium mb-1 block">File Name</label>
            <input 
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="e.g. data.bin"
              disabled={isSimulating}
              className="w-full bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary disabled:opacity-50"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-slate-400 font-medium mb-1 block">File Size (MB)</label>
            <input 
              type="number"
              value={newFileSize}
              onChange={(e) => setNewFileSize(e.target.value)}
              placeholder="e.g. 150"
              disabled={isSimulating}
              className="w-full bg-surfaceHighlight border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary disabled:opacity-50"
            />
          </div>
          <button type="submit" disabled={isSimulating} className="px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
            <Plus className="w-4 h-4" /> Add File
          </button>
        </form>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col overflow-y-auto custom-scrollbar">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Server className="w-5 h-5 text-primary" /> Server Nodes (Memory Blocks)
          </h2>
          {servers.length === 0 && (
            <div className="text-center text-slate-500 my-10 italic">No servers configured. Add a server above to begin.</div>
          )}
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
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-slate-400">
                        {server.used}MB / {server.capacity}MB Used
                      </span>
                      <button 
                        onClick={() => removeServer(server.id)}
                        disabled={isSimulating}
                        className="text-danger hover:text-danger/80 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
          <div className="glass-panel p-6 flex-1 flex flex-col min-h-[300px]">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-secondary" /> Incoming Files
              </h2>
            </div>
            {files.length === 0 && (
              <div className="text-center text-slate-500 my-10 italic">No files configured.</div>
            )}
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
              <AnimatePresence>
                {files.map((file) => (
                  <motion.div 
                    key={file.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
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
                    <div className="flex items-center gap-2">
                      {file.status === 'pending' && <span className="w-2 h-2 rounded-full bg-warning inline-block" />}
                      {file.status === 'allocated' && <CheckCircle2 className="w-5 h-5 text-success" />}
                      {file.status === 'failed' && <XCircle className="w-5 h-5 text-danger" />}
                      <button 
                        onClick={() => removeFile(file.id)}
                        disabled={isSimulating}
                        className="text-slate-500 hover:text-danger transition-colors disabled:opacity-50 ml-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="glass-panel p-4 h-48 flex flex-col shrink-0">
            <h3 className="text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Simulation Log</h3>
            <div className="flex-1 overflow-y-auto font-mono text-xs space-y-1 pr-2 custom-scrollbar">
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
