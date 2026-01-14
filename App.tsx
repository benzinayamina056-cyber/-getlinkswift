
import React from 'react';
import { HashRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import CreateLink from './components/CreateLink';
import Analytics from './components/Analytics';
import { LinkIcon, ChartBarIcon, PlusIcon, BoltIcon } from './components/Icons';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen flex flex-col md:flex-row">
        {/* Sidebar */}
        <nav className="w-full md:w-64 bg-slate-900 text-white p-6 flex-shrink-0 flex flex-col">
          <div className="flex items-center gap-2 mb-10">
            <BoltIcon className="w-8 h-8 text-blue-400" />
            <h1 className="text-xl font-bold tracking-tight">LinkSwift</h1>
          </div>
          
          <div className="flex-1 space-y-2">
            <NavLink to="/" icon={<LinkIcon />} label="Mes Liens" />
            <NavLink to="/create" icon={<PlusIcon />} label="Raccourcir URL" />
            <NavLink to="/analytics" icon={<ChartBarIcon />} label="Global Analytics" />
          </div>

          <div className="mt-auto pt-6 border-t border-slate-800 space-y-4">
            <div className="p-4 bg-slate-800/50 rounded-xl text-sm hidden md:block">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Status</p>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[11px] font-medium text-slate-300">Edge Optimized</span>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-10 bg-slate-50 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<CreateLink />} />
            <Route path="/analytics/:id" element={<Analytics />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => (
  <Link
    to={to}
    className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors text-slate-300 hover:text-white group"
  >
    <span className="text-slate-500 group-hover:text-blue-400 transition-colors">{icon}</span>
    <span className="font-medium text-sm">{label}</span>
  </Link>
);

export default App;
