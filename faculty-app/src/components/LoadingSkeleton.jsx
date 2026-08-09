import React from 'react';

export default function LoadingSkeleton({ type = 'dashboard', count = 3 }) {
  if (type === 'dashboard') {
    return (
      <div className="space-y-6 animate-pulse p-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="space-y-3">
          <div className="w-36 h-5 bg-slate-200 rounded-md" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-44 rounded-2xl bg-slate-200" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'session') {
    return (
      <div className="space-y-6 animate-pulse p-6">
        <div className="h-20 rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-96 rounded-3xl bg-slate-200" />
          <div className="lg:col-span-8 h-96 rounded-3xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-pulse p-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-20 rounded-2xl bg-slate-200" />
      ))}
    </div>
  );
}
