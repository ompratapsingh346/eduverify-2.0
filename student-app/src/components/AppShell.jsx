import React from 'react';
import BottomNavigation from './BottomNavigation';

/**
 * Mobile-first AppShell wrapping page content with bottom navigation
 * and desktop-centered responsive preview
 */
export default function AppShell({ children, showBottomNav = true }) {
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex justify-center selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {/* Mobile container - adapts seamlessly on mobile, centered gracefully on desktop */}
      <div className="w-full max-w-md min-h-screen bg-white dark:bg-slate-900/60 border-x border-slate-200 dark:border-slate-800/70 shadow-2xl flex flex-col relative pb-20 transition-colors duration-200">
        <main className="flex-1 flex flex-col">{children}</main>
        {showBottomNav && <BottomNavigation />}
      </div>
    </div>
  );
}
