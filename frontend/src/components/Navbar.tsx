import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield } from 'lucide-react';

export const Navbar: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const linkClass = (path: string) =>
    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
      isActive(path)
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 font-semibold text-slate-900 shrink-0">
          <span className="w-7 h-7 rounded-md bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Shield className="w-4 h-4" />
          </span>
          <span>DeepGuard</span>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto">
          <Link to="/" className={linkClass('/')}>
            Home
          </Link>
          <Link to="/analyze-image" className={linkClass('/analyze-image')}>
            Analyze Image
          </Link>
          <Link to="/analyze-video" className={linkClass('/analyze-video')}>
            Analyze Video
          </Link>
          <Link to="/analyze-audio" className={linkClass('/analyze-audio')}>
            Analyze Audio
          </Link>
          <Link to="/history" className={linkClass('/history')}>
            History
          </Link>
        </nav>
      </div>
    </header>
  );
};
