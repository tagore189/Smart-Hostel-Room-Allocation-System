import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Activity, HardDrive, Zap, RefreshCw, Info } from 'lucide-react';
import { cn } from '../utils/cn';
import { useSimulation } from '../context/SimulationContext';

const COLORS = ['#3b82f6', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

export default function AnalyticsPanel() {
  const {
    allocationServers, allocationFiles, allocationAlgorithmUsed, allocationRanOnce,
    cacheHits, cacheMisses, replacementAlgorithmUsed, replacementRanOnce,
    replacementFaultsTrend, replacementHistory,
    pagingConfig, pagingPageTable, pagingFrames, pagingRanOnce
  } = useSimulation();

  // ── Fragmentation Data ──
  const fragData = useMemo(() => {
    if (!allocationRanOnce || allocationServers.length === 0) return [];
    const totalCapacity = allocationServers.reduce((a, s) => a + s.capacity, 0);
    const totalUsed = allocationServers.reduce((a, s) => a + s.used, 0);
    const totalFree = totalCapacity - totalUsed;
    const maxFreeBlock = Math.max(...allocationServers.map(s => s.capacity - s.used), 0);
    const externalFrag = totalFree > 0 ? totalFree - maxFreeBlock : 0;
    // Internal fragmentation: sum of wasted space within allocated blocks (approximate as leftover in allocated servers)
    const internalFrag = allocationServers.reduce((a, s) => {
      if (s.used > 0) {
        const remaining = s.capacity - s.used;
        return a + (remaining > 0 && remaining < s.capacity * 0.3 ? remaining : 0);
      }
      return a;
    }, 0);
    return [
      { name: allocationAlgorithmUsed.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()), internal: internalFrag, external: externalFrag }
    ];
  }, [allocationServers, allocationRanOnce, allocationAlgorithmUsed]);

  // ── Hit/Miss Data ──
  const hitData = useMemo(() => {
    if (!replacementRanOnce) return [];
    const total = cacheHits + cacheMisses;
    if (total === 0) return [];
    return [
      { 
        name: replacementAlgorithmUsed.toUpperCase(), 
        hits: Math.round((cacheHits / total) * 100), 
        misses: Math.round((cacheMisses / total) * 100) 
      }
    ];
  }, [cacheHits, cacheMisses, replacementRanOnce, replacementAlgorithmUsed]);

  // ── Page Faults Trend ──
  const faultsTrend = useMemo(() => {
    if (!replacementRanOnce || replacementFaultsTrend.length === 0) return [];
    return replacementFaultsTrend;
  }, [replacementRanOnce, replacementFaultsTrend]);

  // ── Efficiency Pie ──
  const efficiencyData = useMemo(() => {
    if (!allocationRanOnce || allocationServers.length === 0) return [];
    const totalCapacity = allocationServers.reduce((a, s) => a + s.capacity, 0);
    const totalUsed = allocationServers.reduce((a, s) => a + s.used, 0);
    const totalFree = totalCapacity - totalUsed;
    const maxFreeBlock = Math.max(...allocationServers.map(s => s.capacity - s.used), 0);
    const externalFrag = totalFree > 0 ? totalFree - maxFreeBlock : 0;
    const usableFree = totalFree - externalFrag;

    return [
      { name: 'Allocated', value: totalUsed },
      { name: 'Fragmented', value: externalFrag },
      { name: 'Free (Usable)', value: Math.max(usableFree, 0) }
    ].filter(d => d.value > 0);
  }, [allocationServers, allocationRanOnce]);

  // ── Computed Stats ──
  const totalCacheOps = cacheHits + cacheMisses;
  const hitRatio = totalCacheOps > 0 ? Math.round((cacheHits / totalCacheOps) * 100) : 0;
  const totalCapacity = allocationServers.reduce((a, s) => a + s.capacity, 0);
  const totalUsed = allocationServers.reduce((a, s) => a + s.used, 0);
  const storageEfficiency = totalCapacity > 0 ? Math.round((totalUsed / totalCapacity) * 100) : 0;
  const allocatedFiles = allocationFiles.filter(f => f.status === 'allocated').length;
  const failedFiles = allocationFiles.filter(f => f.status === 'failed').length;

  // Best allocation algorithm hint
  const bestAllocation = allocationRanOnce ? allocationAlgorithmUsed.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) : '—';
  const bestCache = replacementRanOnce ? replacementAlgorithmUsed.toUpperCase() : '—';

  const EmptyState = ({ message, sub }) => (
    <div className="h-full flex flex-col items-center justify-center text-slate-500">
      <Info className="w-8 h-8 mb-2 opacity-40" />
      <p className="text-sm">{message}</p>
      {sub && <p className="text-xs mt-1 text-slate-600">{sub}</p>}
    </div>
  );

  return (
    <div className="flex flex-col gap-6 overflow-y-auto custom-scrollbar">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-primary">
          <div className="p-3 bg-primary/20 rounded-lg text-primary"><HardDrive className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Best Allocation</p>
            <p className="text-lg font-bold text-white">{bestAllocation}
              {allocationRanOnce && <span className="text-sm font-normal text-success ml-1">({storageEfficiency}% eff)</span>}
            </p>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-secondary">
          <div className="p-3 bg-secondary/20 rounded-lg text-secondary"><RefreshCw className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Cache Policy</p>
            <p className="text-lg font-bold text-white">{bestCache}
              {replacementRanOnce && <span className="text-sm font-normal text-success ml-1">({hitRatio}% Hit Rate)</span>}
            </p>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-accent">
          <div className="p-3 bg-accent/20 rounded-lg text-accent"><Activity className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Page Faults</p>
            <p className="text-lg font-bold text-white">{replacementRanOnce ? cacheMisses : '—'}
              {replacementRanOnce && <span className="text-sm font-normal text-danger ml-1">(from simulation)</span>}
            </p>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-success">
          <div className="p-3 bg-success/20 rounded-lg text-success"><Zap className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Files Allocated</p>
            <p className="text-lg font-bold text-white">{allocationRanOnce ? `${allocatedFiles}/${allocationFiles.length}` : '—'}
              {failedFiles > 0 && <span className="text-sm font-normal text-danger ml-1">({failedFiles} failed)</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fragmentation Chart */}
        <div className="glass-panel p-6 h-[350px] flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6">Algorithm Fragmentation</h2>
          <div className="flex-1 min-h-[250px]">
            {fragData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minHeight={250}>
                <BarChart data={fragData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" unit=" MB" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                  <Legend />
                  <Bar dataKey="internal" stackId="a" fill="#3b82f6" name="Internal Frag (MB)" />
                  <Bar dataKey="external" stackId="a" fill="#ef4444" name="External Frag (MB)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No fragmentation data" sub="Run a Storage Allocation simulation first" />
            )}
          </div>
        </div>

        {/* Cache Hit/Miss Chart */}
        <div className="glass-panel p-6 h-[350px] flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6">Cache Hit/Miss Ratio</h2>
          <div className="flex-1 min-h-[250px]">
            {hitData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minHeight={250}>
                <BarChart data={hitData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" unit="%" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                  <Legend />
                  <Bar dataKey="hits" fill="#10b981" name="Cache Hits (%)" />
                  <Bar dataKey="misses" fill="#8b5cf6" name="Cache Misses (%)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No cache data" sub="Run a Cache Replacement simulation first" />
            )}
          </div>
        </div>

        {/* Page Faults Over Steps */}
        <div className="glass-panel p-6 h-[350px] flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6">Page Faults Over Steps</h2>
          <div className="flex-1 min-h-[250px]">
            {faultsTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minHeight={250}>
                <LineChart data={faultsTrend} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                  <Legend />
                  {faultsTrend.some(d => d.fifo > 0) && (
                    <Line type="monotone" dataKey="fifo" stroke="#ef4444" strokeWidth={3} name="FIFO Faults" dot={{ r: 4 }} activeDot={{ r: 8 }} />
                  )}
                  {faultsTrend.some(d => d.lru > 0) && (
                    <Line type="monotone" dataKey="lru" stroke="#10b981" strokeWidth={3} name="LRU Faults" dot={{ r: 4 }} activeDot={{ r: 8 }} />
                  )}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No trend data" sub="Run a Cache Replacement simulation first" />
            )}
          </div>
        </div>

        {/* Storage Efficiency Pie */}
        <div className="glass-panel p-6 h-[350px] flex flex-col items-center">
          <h2 className="text-lg font-bold text-white mb-2 self-start">Storage Efficiency Breakdown</h2>
          <div className="flex-1 min-h-[250px] w-full flex items-center justify-center">
            {efficiencyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minHeight={250}>
                <PieChart>
                  <Pie
                    data={efficiencyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {efficiencyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} 
                    formatter={(value) => [`${value} MB`, '']}
                  />
                  <Legend layout="vertical" verticalAlign="middle" align="right" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No efficiency data" sub="Run an Allocation simulation first" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
