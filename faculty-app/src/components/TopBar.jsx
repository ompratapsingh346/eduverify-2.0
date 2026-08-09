import React from 'react';
import { Bell, Search, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { mockFaculty, mockNotifications } from '../data/mockData';

export default function TopBar({ title, subtitle }) {
  const navigate = useNavigate();
  const unreadCount = mockNotifications.filter((n) => n.isUnread).length;

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
      <div>
        <h1 className="text-lg font-extrabold text-slate-900 tracking-tight leading-tight m-0">
          {title || 'Faculty Attendance Control Center'}
        </h1>
        {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Search */}
        <div className="hidden md:flex items-center relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
          <input
            type="text"
            placeholder="Search class or student..."
            className="w-56 pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/20 transition-all"
          />
        </div>

        {/* Live Attendance CTA Header Button */}
        <button
          type="button"
          onClick={() => navigate('/attendance/session/SESSION-001')}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold transition-all cursor-pointer shadow-2xs"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>Live Room: DBMS</span>
        </button>

        {/* Notifications Icon */}
        <Link
          to="/notifications"
          className="relative p-2 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 hover:text-indigo-600 hover:bg-slate-100 transition-colors shadow-2xs"
          aria-label="View notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white shadow-xs">
              {unreadCount}
            </span>
          )}
        </Link>

        {/* Profile Avatar Quick Link */}
        <Link
          to="/profile"
          className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
        >
          <div className="w-7 h-7 rounded-lg overflow-hidden ring-1 ring-indigo-500/30">
            <img src={mockFaculty.avatar} alt={mockFaculty.name} className="w-full h-full object-cover" />
          </div>
          <span className="hidden lg:inline text-xs font-bold text-slate-800">{mockFaculty.name}</span>
        </Link>
      </div>
    </header>
  );
}
