import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, CheckSquare, History, User, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BottomNavigation() {
  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/attendance', label: 'Attendance', icon: CheckSquare, end: false },
    { to: '/history', label: 'History', icon: History, end: false },
    { to: '/timetable', label: 'Schedule', icon: Calendar, end: false },
    { to: '/profile', label: 'Profile', icon: User, end: false },
  ];

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-white/95 dark:bg-slate-950/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800/80 px-3 py-2 shadow-2xl transition-colors duration-200"
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative flex items-center justify-center">
                    <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.4]' : 'stroke-[1.8]'}`} />
                    {isActive && (
                      <motion.div
                        layoutId="nav-glow"
                        className="absolute inset-0 -m-1 bg-indigo-50 dark:bg-indigo-500/15 rounded-xl -z-10"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </div>
                  <span className={`text-[11px] mt-1 tracking-tight ${isActive ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-dot"
                      className="w-1 h-1 bg-indigo-600 dark:bg-indigo-500 rounded-full mt-0.5"
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
