import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, BookOpen, Users2, GraduationCap,
  ClipboardList, UserCheck, CalendarDays, Radio, FileText,
  BarChart3, Bell, ScrollText, Settings, LogOut, ChevronRight,
  ShieldCheck, Layers, DoorOpen, ChevronLeft,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, to: '/' },
    ],
  },
  {
    label: 'Academic',
    items: [
      { label: 'Departments', icon: Building2, to: '/departments' },
      { label: 'Courses', icon: BookOpen, to: '/courses' },
      { label: 'Classes', icon: Layers, to: '/classes' },
      { label: 'Subjects', icon: ClipboardList, to: '/subjects' },
      { label: 'Rooms', icon: DoorOpen, to: '/rooms' },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Students', icon: GraduationCap, to: '/students' },
      { label: 'Faculty', icon: Users2, to: '/faculty' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Enrollments', icon: UserCheck, to: '/enrollments' },
      { label: 'Assignments', icon: ClipboardList, to: '/assignments' },
      { label: 'Timetable', icon: CalendarDays, to: '/timetable' },
    ],
  },
  {
    label: 'Attendance',
    items: [
      { label: 'Live Sessions', icon: Radio, to: '/attendance/live', badge: 'LIVE' },
      { label: 'Records', icon: FileText, to: '/attendance/records' },
      { label: 'Analytics', icon: BarChart3, to: '/attendance/analytics' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Notifications', icon: Bell, to: '/notifications' },
      { label: 'Audit Logs', icon: ScrollText, to: '/audit-logs' },
    ],
  },
];

export default function AdminSidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-slate-200 bg-white transition-all duration-200 overflow-hidden ${
        collapsed ? 'w-16' : 'w-64'
      }`}
      style={{ zIndex: 20 }}
    >
      {/* Brand */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-slate-100 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-black text-slate-900 tracking-tight leading-none">EduVerify</p>
            <p className="text-[10px] text-slate-500 font-semibold tracking-wide mt-0.5">ADMIN PANEL</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
        {NAV_GROUPS.map(group => (
          <div key={group.label} className="mb-1">
            {!collapsed && (
              <p className="px-2 pt-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {group.label}
              </p>
            )}
            {group.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all mb-0.5 ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/60'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 text-[9px] font-black rounded bg-emerald-500 text-white leading-none">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className={`border-t border-slate-100 p-2 space-y-0.5 ${collapsed ? 'flex flex-col items-center' : ''}`}>
        <NavLink
          to="/settings"
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all ${collapsed ? 'justify-center w-10' : 'w-full'} ${
              isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
            }`
          }
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        <button
          type="button"
          onClick={() => navigate('/login')}
          title={collapsed ? 'Logout' : undefined}
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-all cursor-pointer ${collapsed ? 'justify-center w-10' : 'w-full'}`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={onToggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-all cursor-pointer ${collapsed ? 'justify-center w-10' : 'w-full'}`}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
