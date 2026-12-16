import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Home, Image as ImageIcon, Video, Mic, History, Menu, X } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/analyze-image', label: 'Analyze Image', icon: ImageIcon },
    { to: '/analyze-video', label: 'Analyze Video', icon: Video },
    { to: '/analyze-audio', label: 'Analyze Audio', icon: Mic },
    { to: '/history', label: 'History', icon: History },
  ];

  const linkClass = (path: string) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive(path)
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2.5 font-semibold text-slate-900">
          <span className="w-7 h-7 rounded-md bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Shield className="w-4 h-4" />
          </span>
          <span>Deepfake Detector</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-md text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Navigation Window */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col p-4 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 font-semibold text-slate-900 px-2 py-2 mb-6"
        >
          <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Shield className="w-4 h-4" />
          </span>
          <span className="text-base">Deepfake Detector</span>
        </Link>

        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={linkClass(to)}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
};
