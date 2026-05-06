import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Activity, HardDrive, Zap, RefreshCw } from 'lucide-react';
import { cn } from '../utils/cn';

const COLORS = ['#3b82f6', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

const fragData = [
  { name: 'First Fit', internal: 15, external: 45 },
  { name: 'Best Fit', internal: 10, external: 25 },
  { name: 'Worst Fit', internal: 20, external: 55 },
];

const hitData = [
  { name: 'FIFO', hits: 45, misses: 55 },
  { name: 'LRU', hits: 70, misses: 30 },
  { name: 'Optimal', hits: 85, misses: 15 },
];

const pageFaultsTrend = [
  { time: '0m', fifo: 0, lru: 0 },
  { time: '5m', fifo: 12, lru: 8 },
  { time: '10m', fifo: 25, lru: 14 },
  { time: '15m', fifo: 42, lru: 21 },
  { time: '20m', fifo: 58, lru: 25 },
  { time: '25m', fifo: 75, lru: 32 },
  { time: '30m', fifo: 92, lru: 38 },
];

const efficiencyData = [
  { name: 'Allocated', value: 75 },
  { name: 'Wasted (Frag)', value: 15 },
  { name: 'Free', value: 10 },
];

export default function AnalyticsPanel() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-primary">
          <div className="p-3 bg-primary/20 rounded-lg text-primary"><HardDrive className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Best Allocation</p>
            <p className="text-lg font-bold text-white">Best Fit <span className="text-sm font-normal text-success ml-1">(+15% eff)</span></p>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-secondary">
          <div className="p-3 bg-secondary/20 rounded-lg text-secondary"><RefreshCw className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Best Cache Policy</p>
            <p className="text-lg font-bold text-white">LRU <span className="text-sm font-normal text-success ml-1">(70% Hit Rate)</span></p>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-accent">
          <div className="p-3 bg-accent/20 rounded-lg text-accent"><Activity className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Page Faults</p>
            <p className="text-lg font-bold text-white">342 <span className="text-sm font-normal text-danger ml-1">(Last 24h)</span></p>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4 border-l-4 border-success">
          <div className="p-3 bg-success/20 rounded-lg text-success"><Zap className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium">System Health</p>
            <p className="text-lg font-bold text-white">94% <span className="text-sm font-normal text-success ml-1">Optimal</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 h-[350px] flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6">Algorithm Fragmentation Comparison</h2>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={250}>
              <BarChart data={fragData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="internal" stackId="a" fill="#3b82f6" name="Internal Fragmentation (MB)" />
                <Bar dataKey="external" stackId="a" fill="#ef4444" name="External Fragmentation (MB)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 h-[350px] flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6">Cache Hit/Miss Ratio by Policy</h2>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={250}>
              <BarChart data={hitData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="hits" fill="#10b981" name="Cache Hits (%)" />
                <Bar dataKey="misses" fill="#8b5cf6" name="Cache Misses (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 h-[350px] flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6">Page Faults Over Time</h2>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={250}>
              <LineChart data={pageFaultsTrend} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="fifo" stroke="#ef4444" strokeWidth={3} name="FIFO Faults" dot={{ r: 4 }} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="lru" stroke="#10b981" strokeWidth={3} name="LRU Faults" dot={{ r: 4 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 h-[350px] flex flex-col items-center">
          <h2 className="text-lg font-bold text-white mb-2 self-start">Overall Storage Efficiency</h2>
          <div className="flex-1 min-h-[250px] w-full flex items-center justify-center">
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
                <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
