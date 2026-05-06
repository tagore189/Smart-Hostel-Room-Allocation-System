import React from 'react';
import { motion } from 'framer-motion';
import { 
  HardDrive, 
  Database, 
  Cpu, 
  Activity,
  ArrowRight,
  Server,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { cn } from '../utils/cn';

const storageData = [
  { name: 'Mon', usage: 45 },
  { name: 'Tue', usage: 52 },
  { name: 'Wed', usage: 48 },
  { name: 'Thu', usage: 61 },
  { name: 'Fri', usage: 59 },
  { name: 'Sat', usage: 75 },
  { name: 'Sun', usage: 70 },
];

const cacheData = [
  { name: 'Hit', value: 85, color: '#10b981' },
  { name: 'Miss', value: 15, color: '#ef4444' },
];

const StatCard = ({ title, value, icon: Icon, trend, trendValue, colorClass, delay }) => (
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
      <div className={cn(
        "text-xs font-semibold px-2 py-1 rounded-full",
        trend === 'up' ? 'text-success bg-success/10' : 
        trend === 'down' ? 'text-danger bg-danger/10' : 'text-primary bg-primary/10'
      )}>
        {trend === 'up' ? '+' : trend === 'down' ? '-' : ''}{trendValue}
      </div>
    </div>
    <div>
      <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
    </div>
  </motion.div>
);

export default function Dashboard({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Storage Capacity" 
          value="128.5 TB" 
          icon={HardDrive} 
          trend="up" 
          trendValue="2.4%" 
          colorClass="bg-primary"
          delay={0.1}
        />
        <StatCard 
          title="Active Cache Size" 
          value="16.0 GB" 
          icon={Cpu} 
          trend="up" 
          trendValue="0.8%" 
          colorClass="bg-secondary"
          delay={0.2}
        />
        <StatCard 
          title="Overall Fragmentation" 
          value="14.2%" 
          icon={AlertCircle} 
          trend="down" 
          trendValue="1.5%" 
          colorClass="bg-warning"
          delay={0.3}
        />
        <StatCard 
          title="Cache Hit Ratio" 
          value="85.4%" 
          icon={Activity} 
          trend="up" 
          trendValue="4.2%" 
          colorClass="bg-success"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="lg:col-span-2 glass-panel p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Storage Utilization</h2>
              <p className="text-sm text-slate-400">7-day network storage load</p>
            </div>
            <button 
              onClick={() => onNavigate('allocation')}
              className="text-primary text-sm font-medium hover:text-white flex items-center gap-1 transition-colors"
            >
              Open Simulator <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-64 min-h-[256px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={250}>
              <AreaChart data={storageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="usage" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsage)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="glass-panel p-6 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Cache Performance</h2>
              <p className="text-sm text-slate-400">Hit vs Miss Ratio</p>
            </div>
            <button 
              onClick={() => onNavigate('replacement')}
              className="text-secondary text-sm font-medium hover:text-white flex items-center gap-1 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex-1 flex flex-col justify-center items-center relative">
            <div className="w-48 h-48 relative flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#334155" strokeWidth="12" />
                <circle 
                  cx="50" cy="50" r="40" 
                  fill="transparent" 
                  stroke="#10b981" 
                  strokeWidth="12" 
                  strokeDasharray={`${85 * 2.51} 251`} 
                  strokeLinecap="round" 
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-white">85%</span>
                <span className="text-xs text-slate-400 font-medium">Hit Rate</span>
              </div>
            </div>
            
            <div className="flex gap-6 mt-6 w-full justify-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-success"></div>
                <span className="text-sm text-slate-300">Hits (85%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-surfaceHighlight border border-slate-500"></div>
                <span className="text-sm text-slate-300">Misses (15%)</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
          <div className="space-y-4">
            {[
              { name: 'Node Alpha (SSD)', used: 78, status: 'Healthy', color: 'bg-accent' },
              { name: 'Node Beta (SSD)', used: 45, status: 'Healthy', color: 'bg-primary' },
              { name: 'Node Gamma (HDD)', used: 92, status: 'Warning', color: 'bg-warning' },
            ].map((node, i) => (
              <div key={i} className="bg-surfaceHighlight/30 rounded-lg p-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-200">{node.name}</span>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    node.status === 'Healthy' ? 'text-success bg-success/10' : 'text-warning bg-warning/10'
                  )}>{node.status}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${node.used}%` }}
                      transition={{ duration: 1, delay: 0.8 + (i * 0.1) }}
                      className={cn("h-full rounded-full", node.color)}
                    />
                  </div>
                  <span className="text-xs text-slate-400 w-8">{node.used}%</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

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
            <h2 className="text-xl font-bold text-white mb-2">Ready to Simulate?</h2>
            <p className="text-slate-400 text-sm mb-6 max-w-sm">
              Explore memory management algorithms including First Fit, Best Fit, FIFO, and LRU in a visual, interactive environment.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => onNavigate('allocation')}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-primary/20"
              >
                Start Allocation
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
