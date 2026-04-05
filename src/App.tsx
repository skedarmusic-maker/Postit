import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Settings as SettingsIcon, LayoutDashboard } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';

function Sidebar() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900 flex flex-col hidden md:flex">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">PostIT</h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        <Link to="/" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/') ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-slate-800/50 text-slate-400'}`}>
          <LayoutDashboard className="w-5 h-5" />
          <span className="font-medium">Dashboard</span>
        </Link>
        <Link to="/settings" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/settings') ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-slate-800/50 text-slate-400'}`}>
          <SettingsIcon className="w-5 h-5" />
          <span className="font-medium">Configurações</span>
        </Link>
      </nav>
    </aside>
  );
}

function App() {
  return (
    <Router>
      <div className="flex h-screen w-full bg-slate-950 text-slate-200">
        <Sidebar />
        <main className="flex-1 overflow-y-auto w-full">
          {/* Mobile header (basic) */}
          <div className="md:hidden p-4 border-b border-slate-800 flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">PostIT</h1>
            <div className="flex gap-2">
              <Link to="/" className="p-2 bg-slate-800 rounded"><LayoutDashboard className="w-5 h-5" /></Link>
              <Link to="/settings" className="p-2 bg-slate-800 rounded"><SettingsIcon className="w-5 h-5" /></Link>
            </div>
          </div>
          
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
