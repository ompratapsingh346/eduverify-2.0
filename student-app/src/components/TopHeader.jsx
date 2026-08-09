import React from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockStudent, mockNotifications } from '../data/mockData';

export default function TopHeader({ title, subtitle, showGreeting = true }) {
  const unreadCount = mockNotifications.filter((n) => n.isUnread).length;

  return (
    <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-xl border-b border-slate-200 px-4 py-3 sm:px-5 shadow-xs">
      <div className="flex items-center justify-between">
        {showGreeting ? (
          <div className="flex items-center gap-3">
            <Link to="/profile" className="relative group cursor-pointer">
              <div className="w-10 h-10 rounded-2xl overflow-hidden ring-2 ring-indigo-500/40 p-0.5 bg-gradient-to-br from-indigo-500 to-blue-600 transition-transform group-hover:scale-105 shadow-sm">
                <img
                  src={mockStudent.avatar}
                  alt={mockStudent.name}
                  className="w-full h-full object-cover rounded-[14px]"
                />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
            </Link>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight m-0">
                  Good Morning, {mockStudent.shortName} <span className="inline-block animate-bounce">👋</span>
                </h1>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {mockStudent.shortCourse} • Sem {mockStudent.semester} • Roll {mockStudent.rollNumber}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight m-0">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500 font-medium mt-0.5">{subtitle}</p>}
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Notifications Bell */}
          <Link
            to="/notifications"
            className="relative p-2.5 rounded-2xl bg-slate-50 text-slate-700 border border-slate-200 hover:text-indigo-600 hover:bg-slate-100 transition-all cursor-pointer shadow-xs"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600" />
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
