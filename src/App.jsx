import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import Dashboard from './modules/Dashboard';
import AllocationEngine from './modules/AllocationEngine';
import PagingEngine from './modules/PagingEngine';
import ReplacementEngine from './modules/ReplacementEngine';
import AnalyticsPanel from './modules/AnalyticsPanel';

function App() {
  const [activeModule, setActiveModule] = useState('dashboard');

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard onNavigate={setActiveModule} />;
      case 'allocation': return <AllocationEngine />;
      case 'paging': return <PagingEngine />;
      case 'replacement': return <ReplacementEngine />;
      case 'analytics': return <AnalyticsPanel />;
      default: return <Dashboard onNavigate={setActiveModule} />;
    }
  };

  return (
    <div className="flex h-screen bg-background text-slate-200 overflow-hidden font-sans selection:bg-primary/30 selection:text-white">
      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-gradient-to-br from-background via-background to-surfaceHighlight/20">
        <TopNavbar activeModule={activeModule} />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 z-10 relative custom-scrollbar">
          {/* Enhanced ambient background glow */}
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10 animate-float" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/5 blur-[100px] rounded-full pointer-events-none -z-10 animate-float" style={{ animationDelay: '3s' }} />
          
          <div className="max-w-[1400px] mx-auto h-full">
            {renderModule()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
