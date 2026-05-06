import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  HardDrive, 
  Cpu, 
  Activity,
  ArrowRight,
  Server,
  AlertCircle,
  Database,
  Info
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { cn } from '../utils/cn';
import { useSimulation } from '../context/SimulationContext';

const StatCard = ({ title, value, subtitle, icon: Icon, colorClass, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className="glass-panel p-5 relative overflow-hidden group"
  >
    <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10 transition-transform group-hover:scale-110", colorClass)} />
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 rounded-lg bg-surfaceHighlight text-white">
        <Icon className="w-5 h-5" />
      </div>
      {subtitle && (
        <div className="text-xs font-semibold px-2 py-1 rounded-full text-primary bg-primary/10">
          {subtitle}
        </div>
      )}
    </div>
    <div>
      <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
    </div>
  </motion.div>
);

export default function Dashboard({ onNavigate }) {
  const {
    allocationServers, allocationFiles, allocationAlgorithmUsed, allocationRanOnce,
    cacheHits, cacheMisses, replacementAlgorithmUsed, replacementRanOnce,
    pagingConfig, pagingPageTable, pagingFrames, pagingRanOnce,
    replacementFaultsTrend
  } = useSimulation();

  // ── Computed Allocation Stats ──
  const totalCapacity = useMemo(() => allocationServers.reduce((a, s) => a + s.capacity, 0), [allocationServers]);
  const totalUsed = useMemo(() => allocationServers.reduce((a, s) => a + s.used, 0), [allocationServers]);
  const storageEfficiency = totalCapacity > 0 ? Math.round((totalUsed / totalCapacity) * 100) : 0;
  const fragmentation = useMemo(() => {
    const totalFree = allocationServers.reduce((a, s) => a + (s.capacity - s.used), 0);
    const maxFree = allocationServers.length > 0 ? Math.max(...allocationServers.map(s => s.capacity - s.used)) : 0;
    return totalFree > 0 ? totalFree - maxFree : 0;
  }, [allocationServers]);
  const allocatedCount = allocationFiles.filter(f => f.status === 'allocated').length;
  const failedCount = allocationFiles.filter(f => f.status === 'failed').length;

  // ── Computed Cache Stats ──
  const totalCacheOps = cacheHits + cacheMisses;
  const hitRatio = totalCacheOps > 0 ? Math.round((cacheHits / totalCacheOps) * 100) : 0;

  // ── Computed Paging Stats ──
  const pagingMapped = pagingPageTable.length;
  const pagingTotalFrames = pagingConfig.totalFrames || 0;
  const pagingUsedFrames = pagingFrames.filter(f => f !== null).length;

  // ── Server Utilization Data for Chart ──
  const serverChartData = useMemo(() => {
    return allocationServers.map(s => ({
      name: `Srv ${s.id}`,
      usage: s.capacity > 0 ? Math.round((s.used / s.capacity) * 100) : 0
    }));
  }, [allocationServers]);

  const hasAnyData = allocationRanOnce || replacementRanOnce || pagingRanOnce;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Storage Capacity" 
          value={totalCapacity > 0 ? `${totalCapacity} MB` : '—'} 
          subtitle={allocationRanOnce ? `${storageEfficiency}% used` : 'Not run'}
          icon={HardDrive} 
          colorClass="bg-primary"
          delay={0.1}
        />
        <StatCard 
          title="Cache Hit Ratio" 
          value={replacementRanOnce ? `${hitRatio}%` : '—'} 
          subtitle={replacementRanOnce ? `${replacementAlgorithmUsed.toUpperCase()}` : 'Not run'}
          icon={Cpu} 
          colorClass="bg-secondary"
          delay={0.2}
        />
        <StatCard 
          title="Fragmentation" 
          value={allocationRanOnce ? `${fragmentation} MB` : '—'} 
          subtitle={allocationRanOnce ? allocationAlgorithmUsed.replace('-', ' ') : 'Not run'}
          icon={AlertCircle} 
          colorClass="bg-warning"
          delay={0.3}
        />
        <StatCard 
          title="Page Faults" 
          value={replacementRanOnce ? `${cacheMisses}` : '—'} 
          subtitle={replacementRanOnce ? `${cacheHits} hits` : 'Not run'}
          icon={Activity} 
          colorClass="bg-success"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Storage Utilization Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="lg:col-span-2 glass-panel p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Server Utilization</h2>
              <p className="text-sm text-slate-400">
                {allocationRanOnce 
                  ? `${allocationServers.length} servers – ${allocationAlgorithmUsed.replace('-', ' ')} algorithm`
                  : 'Run an allocation simulation to see data'}
              </p>
            </div>
            <button 
              onClick={() => onNavigate('allocation')}
              className="text-primary text-sm font-medium hover:text-white flex items-center gap-1 transition-colors"
            >
              Open Simulator <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-64 min-h-[256px]">
            {serverChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minHeight={250}>
                <AreaChart data={serverChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                    formatter={(value) => [`${value}%`, 'Usage']}
                  />
                  <Area type="monotone" dataKey="usage" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsage)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <Info className="w-10 h-10 mb-3 opacity-50" />
                <p className="text-sm">No allocation data yet.</p>
                <p className="text-xs mt-1">Go to <button onClick={() => onNavigate('allocation')} className="text-primary underline">Storage Allocation</button> and run a simulation.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Cache Performance */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="glass-panel p-6 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Cache Performance</h2>
              <p className="text-sm text-slate-400">
                {replacementRanOnce ? `${replacementAlgorithmUsed.toUpperCase()} – Hit vs Miss` : 'Run replacement sim first'}
              </p>
            </div>
            <button 
              onClick={() => onNavigate('replacement')}
              className="text-secondary text-sm font-medium hover:text-white flex items-center gap-1 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex-1 flex flex-col justify-center items-center relative">
            {replacementRanOnce ? (
              <>
                <div className="w-48 h-48 relative flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#334155" strokeWidth="12" />
                    <circle 
                      cx="50" cy="50" r="40" 
                      fill="transparent" 
                      stroke="#10b981" 
                      strokeWidth="12" 
                      strokeDasharray={`${hitRatio * 2.51} 251`} 
                      strokeLinecap="round" 
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-white">{hitRatio}%</span>
                    <span className="text-xs text-slate-400 font-medium">Hit Rate</span>
                  </div>
                </div>
                
                <div className="flex gap-6 mt-6 w-full justify-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-success"></div>
                    <span className="text-sm text-slate-300">Hits ({cacheHits})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-surfaceHighlight border border-slate-500"></div>
                    <span className="text-sm text-slate-300">Misses ({cacheMisses})</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center text-slate-500">
                <Info className="w-10 h-10 mb-3 opacity-50 mx-auto" />
                <p className="text-sm">No cache data yet.</p>
                <p className="text-xs mt-1">Run a <button onClick={() => onNavigate('replacement')} className="text-secondary underline">Cache Replacement</button> simulation.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Server Nodes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="glass-panel p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <Server className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-bold text-white">Active Server Nodes</h2>
          </div>
          {allocationServers.length > 0 ? (
            <div className="space-y-4">
              {allocationServers.map((node, i) => {
                const usedPct = node.capacity > 0 ? Math.round((node.used / node.capacity) * 100) : 0;
                return (
                  <div key={node.id} className="bg-surfaceHighlight/30 rounded-lg p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-slate-200">Server {node.id} ({node.capacity}MB)</span>
                      <span className={cn(
                        "text-xs px-2 py-0.5 rounded-full",
                        usedPct > 85 ? 'text-warning bg-warning/10' : 'text-success bg-success/10'
                      )}>{usedPct > 85 ? 'High Load' : 'Healthy'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${usedPct}%` }}
                          transition={{ duration: 1, delay: 0.8 + (i * 0.1) }}
                          className={cn("h-full rounded-full", usedPct > 85 ? 'bg-warning' : 'bg-accent')}
                        />
                      </div>
                      <span className="text-xs text-slate-400 w-8">{usedPct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-slate-500 py-6">
              <Info className="w-8 h-8 mb-2 opacity-50 mx-auto" />
              <p className="text-sm">No servers configured.</p>
              <p className="text-xs mt-1">Go to <button onClick={() => onNavigate('allocation')} className="text-primary underline">Storage Allocation</button> to add servers.</p>
            </div>
          )}
        </motion.div>

        {/* CTA Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="glass-panel p-6 bg-gradient-to-br from-surface/80 to-primary/5"
        >
          <div className="h-full flex flex-col justify-center items-start">
            <div className="p-3 bg-primary/20 text-primary rounded-xl mb-4">
              <Database className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">
              {hasAnyData ? 'Simulation Active' : 'Ready to Simulate?'}
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-sm">
              {hasAnyData 
                ? 'Your simulation data is live. All metrics above are computed from your latest runs. Explore another module or re-run to update.'
                : 'Explore memory management algorithms including First Fit, Best Fit, FIFO, and LRU in a visual, interactive environment.'
              }
            </p>
            <div className="flex gap-3 flex-wrap">
              <button 
                onClick={() => onNavigate('allocation')}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-primary/20"
              >
                Storage Allocation
              </button>
              <button 
                onClick={() => onNavigate('paging')}
                className="px-4 py-2 bg-accent hover:bg-accent/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-accent/20"
              >
                Paging Simulator
              </button>
              <button 
                onClick={() => onNavigate('replacement')}
                className="px-4 py-2 bg-surfaceHighlight hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600"
              >
                Cache Replacement
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
