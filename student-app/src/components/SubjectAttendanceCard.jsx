import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { LinearAttendanceProgress } from './AttendanceProgress';
import AttendanceStatus from './AttendanceStatus';
import { ChevronRight, CheckCircle2, XCircle, Layers } from 'lucide-react';

export default function SubjectAttendanceCard({ subject, index = 0 }) {
  const {
    id,
    code,
    name,
    shortName,
    percentage,
    present,
    absent,
    total,
    faculty,
    threshold = 75,
    safeMargin,
    classesNeededFor75,
  } = subject;

  const isWarning = percentage < 75;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`rounded-2xl p-4 border transition-all ${
        isWarning
          ? 'bg-amber-50/70 dark:bg-slate-900/90 border-amber-300 dark:border-amber-500/30 shadow-amber-500/5'
          : 'glass-card border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/30'
      } shadow-md`}
    >
      {/* Top Header with Code and Percentage */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 font-mono">
              {code}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">{faculty}</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight m-0 leading-tight">
            {name || shortName}
          </h3>
        </div>

        <div className="text-right shrink-0">
          <div
            className={`text-xl font-extrabold tracking-tight ${
              percentage >= 75
                ? 'text-emerald-600 dark:text-emerald-400'
                : percentage >= 65
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {percentage.toFixed(1)}%
          </div>
          <AttendanceStatus percentage={percentage} size="sm" showIcon={false} />
        </div>
      </div>

      {/* Numerical breakdown */}
      <div className="grid grid-cols-3 gap-2 my-3 text-xs">
        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            Present
          </span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">{present}</span>
        </div>

        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <XCircle className="w-3 h-3 text-rose-500" />
            Absent
          </span>
          <span className="font-bold text-rose-600 dark:text-rose-400">{absent}</span>
        </div>

        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Layers className="w-3 h-3 text-indigo-500" />
            Total
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-200">{total}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
          <span>Progress</span>
          <span>Required: {threshold}%</span>
        </div>
        <LinearAttendanceProgress percentage={percentage} height="h-2" />
      </div>

      {/* Action Footer */}
      <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
        <span className="text-xs text-slate-600 dark:text-slate-400">
          {safeMargin >= 0 ? (
            <span className="text-emerald-600 dark:text-emerald-400/90 font-medium">Safe by {safeMargin.toFixed(1)}%</span>
          ) : (
            <span className="text-amber-600 dark:text-amber-400 font-semibold">Attend next {classesNeededFor75} classes</span>
          )}
        </span>

        <Link
          to={`/attendance/subject/${id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors py-1 px-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20"
        >
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}
