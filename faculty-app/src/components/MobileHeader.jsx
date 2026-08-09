import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  QrCode,
  Sparkles,
  History,
  BarChart3,
  User,
  Bell,
  LogOut,
} from 'lucide-react';
import { mockFaculty, mockNotifications } from '../data/mockData';

export default function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const unreadCount = mockNotifications.filter((n) => n.isUnread).length;

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/classes', label: 'My Classes', icon: BookOpen },
    { to: '/attendance', label: 'Attendance Setup', icon: QrCode },
    { to: '/attendance/session/SESSION-001', label: 'Live Attendance Room', icon: Sparkles, badge: 'LIVE' },
    { to: '/attendance/history', label: 'Attendance History', icon: History },
    { to: '/reports', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Faculty Profile', icon: User },
  ];

  return (
    <header className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 shadow-xs">
      <div className="flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <GraduationCap className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-sm tracking-tight">EduVerify</span>
            <span className="ml-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
              FACULTY
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          {/* Notifications link */}
          <Link
            to="/notifications"
            className="relative p-2 rounded-xl bg-slate-50 text-slate-700 border border-slate-200"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-indigo-600 text-[8px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* Drawer trigger */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isOpen && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 animate-in fade-in duration-200">
          <div className="p-2 mb-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden ring-1 ring-indigo-500/30">
              <img src={mockFaculty.avatar} alt={mockFaculty.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">{mockFaculty.name}</div>
              <div className="text-[10px] text-slate-500 font-mono">{mockFaculty.employeeId}</div>
            </div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate('/login');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout from Faculty Portal</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
