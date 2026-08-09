import React from 'react';
import { motion } from 'framer-motion';

export default function AttendanceProgress({
  present = 32,
  total = 45,
  className = '',
}) {
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  let barColor = 'bg-emerald-500';
  if (percentage < 65) barColor = 'bg-rose-500';
  else if (percentage < 75) barColor = 'bg-amber-500';

  return (
    <div className={`bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-bold text-slate-800">
          Attendance Progress: <span className="font-mono text-indigo-700">{present} / {total} Present</span>
        </div>
        <span className="text-sm font-black text-slate-900 font-mono">{percentage}%</span>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percentage, 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
