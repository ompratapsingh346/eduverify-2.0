import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  QrCode,
  History,
  BarChart3,
  User,
  Bell,
  LogOut,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { mockFaculty } from '../data/mockData';

export default function Sidebar({ className = '' }) {
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/classes', label: 'My Classes', icon: BookOpen },
    { to: '/attendance', label: 'Attendance Setup', icon: QrCode },
    {
      to: '/attendance/session/SESSION-001',
      label: 'Live Room',
      icon: Sparkles,
      badge: 'LIVE',
      badgeColor: 'bg-emerald-500 text-white',
    },
    { to: '/attendance/history', label: 'Session History', icon: History },
    { to: '/reports', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Faculty Profile', icon: User },
  ];

  return (
    <aside className={`w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-screen sticky top-0 select-none ${className}`}>
      {/* Brand Header */}
      <div>
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <GraduationCap className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-base tracking-tight">EduVerify</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                  FACULTY
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Attendance Control Center</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                          isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse ${
                          isActive ? 'bg-white text-indigo-700' : item.badgeColor
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Logout Box */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl overflow-hidden ring-2 ring-indigo-500/20 bg-indigo-100 shrink-0">
              <img
                src={mockFaculty.avatar}
                alt={mockFaculty.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-slate-900 truncate leading-tight">{mockFaculty.name}</h4>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{mockFaculty.employeeId}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/login')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
