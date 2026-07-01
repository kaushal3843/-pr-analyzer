import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppDispatch } from '../hooks/redux';
import { logout } from '../features/auth/authSlice';
import { GithubIcon } from './GithubIcon';
import { LayoutDashboard, History, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

export const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="border-b border-gray-800 bg-[#161b22]/70 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 font-bold text-xl text-white tracking-tight"
          >
            <div className="w-8 h-8 bg-purple-500/10 border border-purple-500/30 rounded-lg flex items-center justify-center">
              <GithubIcon className="w-5 h-5 text-purple-400" />
            </div>
            <span>GitHub PR Analyzer</span>
          </Link>

          <div className="hidden sm:flex items-center gap-1.5 ml-4">
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive('/dashboard')
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>

            <Link
              to="/history"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive('/history')
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <History className="w-4 h-4" />
              <span>History</span>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile navigation links */}
          <div className="flex sm:hidden items-center gap-1">
            <Link
              to="/dashboard"
              className={`p-2 rounded-lg transition-colors ${
                isActive('/dashboard') ? 'bg-purple-500/10 text-purple-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
            </Link>
            <Link
              to="/history"
              className={`p-2 rounded-lg transition-colors ${
                isActive('/history') ? 'bg-purple-500/10 text-purple-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-5 h-5" />
            </Link>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 border border-gray-800 hover:border-gray-700 px-3.5 py-1.5 rounded-xl transition-all cursor-pointer active:scale-[0.98]"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
