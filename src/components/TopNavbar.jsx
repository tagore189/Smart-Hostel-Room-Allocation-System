import React from 'react';
import { Bell, Search, Activity, Cpu } from 'lucide-react';
import { cn } from '../utils/cn';

export default function TopNavbar({ activeModule }) {
  const getModuleTitle = () => {
    switch (activeModule) {
      case 'dashboard': return 'System Overview';
      case 'allocation': return 'Storage Allocation Engine';
      case 'paging': return 'Virtual Memory Mapping';
      case 'replacement': return 'Cache Replacement Simulator';
      case 'analytics': return 'Performance Analytics';
      default: return 'Overview';
    }
  };

  return (
    <header className="h-20 flex items-center justify-between px-6 md:px-8 bg-surface/50 backdrop-blur-xl border-b border-slate-700/50 sticky top-0 z-20">
      <div className="flex items-center gap-6">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {getModuleTitle()}
        </h1>
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/15 border border-success/30 text-success text-xs font-semibold uppercase tracking-wider">
          <Activity className="w-3.5 h-3.5" />
          System Online
        </div>
      </div>

      <div className="flex items-center gap-6 md:gap-8">
        <div className="hidden md:flex items-center gap-6 text-sm">
          <div className="flex flex-col items-end">
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">CPU Usage</span>
            <span className="text-accent font-bold flex items-center gap-1.5 text-base">
              <Cpu className="w-4 h-4" />
              12%
            </span>
          </div>
          <div className="w-px h-10 bg-slate-700/50"></div>
          <div className="flex flex-col items-end">
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Active Memory</span>
            <span className="text-primary font-bold text-base">4.2 GB</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2.5 rounded-full text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full border-2 border-surface"></span>
          </button>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-sm font-bold text-white shadow-glow-primary cursor-pointer hover:scale-105 transition-transform">
            JD
          </div>
        </div>
      </div>
    </header>
  );
}
