import React from 'react';
import { Check, X, ShieldCheck, Clock, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AttendanceHistoryItem({ item, index = 0 }) {
  const isPresent = item.status === 'present';

  return (
    <motion.div
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.25 }}
      className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs"
    >
      <div className="flex items-center gap-3">
        {/* Status Indicator Icon */}
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
            isPresent
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
          }`}
        >
          {isPresent ? <Check className="w-5 h-5 stroke-[2.5]" /> : <X className="w-5 h-5 stroke-[2.5]" />}
        </div>

        {/* Date and Subject Information */}
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.formattedDate || item.date}</span>
            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight m-0">
              {item.subjectFull || item.subject}
            </h4>
          </div>

          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
              {item.time}
            </span>
            {item.room && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                  {item.room}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right side verification state badge */}
      <div className="text-right">
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
            isPresent
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
          }`}
        >
          {isPresent ? '✓ Present' : '✕ Absent'}
        </span>
        {isPresent && item.method && (
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-end gap-1">
            <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
            <span>QR + Biometric</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
