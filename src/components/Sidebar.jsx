import React from 'react';
import { 
  LayoutDashboard, 
  Server, 
  HardDrive, 
  Cpu, 
  BarChart3, 
  Settings,
  Cloud
} from 'lucide-react';
import { cn } from '../utils/cn';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'allocation', label: 'Storage Allocation', icon: Server },
  { id: 'paging', label: 'Paging Simulator', icon: HardDrive },
  { id: 'replacement', label: 'Cache Management', icon: Cpu },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({ activeModule, setActiveModule }) {
  return (
    <aside className="w-64 bg-surface/80 border-r border-slate-700/50 flex flex-col backdrop-blur-xl hidden md:flex z-30">
      <div className="h-20 flex items-center px-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3 text-primary">
          <div className="p-2 bg-primary/20 rounded-xl">
            <Cloud className="w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">CloudOS</span>
        </div>
      </div>
      
      <div className="flex-1 py-8 px-4 flex flex-col gap-2">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 px-2">
          Platform Menu
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={cn(
                "flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 w-full text-left group",
                isActive 
                  ? "bg-primary text-white shadow-glow-primary translate-x-1" 
                  : "text-slate-400 hover:bg-surfaceHighlight/50 hover:text-slate-200 hover:translate-x-1"
              )}
            >
              <Icon className={cn("w-5 h-5 transition-colors", isActive ? "text-white" : "text-slate-500 group-hover:text-primary")} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-700/50">
        <button className="flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-surfaceHighlight/50 hover:text-slate-200 transition-all w-full group">
          <Settings className="w-5 h-5 text-slate-500 group-hover:text-slate-300" />
          System Settings
        </button>
      </div>
    </aside>
  );
}
