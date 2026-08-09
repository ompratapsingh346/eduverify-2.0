import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Noticeable yet professional amber alert for subject below 75%
 */
export default function LowAttendanceAlert({ subject, className = '' }) {
  const subjectName = subject?.name || subject?.shortName || 'Computer Networks';
  const percentage = subject?.percentage || 68.2;
  const classesNeeded = subject?.classesNeededFor75 || 4;
  const subjectId = subject?.id || 'cn';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-4 bg-amber-50 dark:bg-gradient-to-r dark:from-amber-500/10 dark:via-amber-600/10 dark:to-amber-500/5 border border-amber-300 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 shadow-md ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0 mt-0.5">
          <AlertTriangle className="w-5 h-5" />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200 tracking-tight m-0">
              Attendance Alert
            </h3>
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-400/50 dark:border-amber-500/30 font-mono">
              {percentage.toFixed(1)}%
            </span>
          </div>

          <p className="text-xs text-amber-800 dark:text-amber-200/90 mt-1 leading-relaxed">
            Your <strong className="text-slate-900 dark:text-white font-semibold">{subjectName}</strong> attendance is{' '}
            <strong className="text-amber-700 dark:text-amber-300 font-bold">{percentage.toFixed(1)}%</strong>.
          </p>

          <p className="text-xs text-amber-700 dark:text-amber-300/80 mt-1 font-medium">
            You need to attend the next <strong className="text-slate-900 dark:text-white underline">{classesNeeded} classes</strong> consecutively to reach 75%.
          </p>

          <div className="mt-3 flex items-center justify-end">
            <Link
              to={`/attendance/subject/${subjectId}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 transition-colors bg-amber-100 dark:bg-amber-500/15 hover:bg-amber-200 dark:hover:bg-amber-500/25 px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-500/30"
            >
              <span>View Attendance</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
