import React from 'react';

/**
 * Reusable shimmer skeleton loader for various views
 */
export default function LoadingSkeleton({ type = 'dashboard', count = 3 }) {
  if (type === 'dashboard') {
    return (
      <div className="space-y-4 animate-pulse p-4">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-1.5">
              <div className="w-32 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="w-24 h-3 bg-slate-100 dark:bg-slate-800/60 rounded-md" />
            </div>
          </div>
          <div className="w-9 h-9 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>

        {/* Live CTA Skeleton */}
        <div className="h-44 rounded-3xl bg-slate-200 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700/50" />

        {/* Overall Attendance Skeleton */}
        <div className="h-56 rounded-3xl bg-slate-200 dark:bg-slate-800/60" />

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
          <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
          <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
        </div>

        {/* Classes List */}
        <div className="space-y-3 pt-2">
          <div className="w-36 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
          <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
          <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
        </div>
      </div>
    );
  }

  if (type === 'attendance') {
    return (
      <div className="space-y-4 animate-pulse p-4">
        <div className="h-48 rounded-3xl bg-slate-200 dark:bg-slate-800/80" />
        <div className="space-y-3 pt-2">
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
          ))}
        </div>
      </div>
    );
  }

  if (type === 'history') {
    return (
      <div className="space-y-3 animate-pulse p-4">
        <div className="flex gap-2 mb-2">
          <div className="w-16 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="w-20 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="w-20 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        {Array.from({ length: count + 2 }).map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
        ))}
      </div>
    );
  }

  if (type === 'timetable') {
    return (
      <div className="space-y-3 animate-pulse p-4">
        <div className="flex justify-between gap-1 mb-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex-1 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800/60" />
          ))}
        </div>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-pulse p-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-800/50" />
      ))}
    </div>
  );
}
