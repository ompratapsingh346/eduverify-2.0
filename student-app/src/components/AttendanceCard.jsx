import React from 'react';
import { motion } from 'framer-motion';
import { CircularAttendanceProgress } from './AttendanceProgress';
import AttendanceStatus from './AttendanceStatus';
import { CheckCircle2, XCircle, Layers, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Overall Attendance Card (Hero component on dashboard)
 */
export default function AttendanceCard({ summary, className = '' }) {
  const {
    overallPercentage = 86.4,
    presentCount = 152,
    absentCount = 24,
    totalClasses = 176,
  } = summary || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`bg-white rounded-3xl p-5 border border-slate-200/90 relative overflow-hidden shadow-sm hover:shadow-md transition-shadow ${className}`}
    >
      {/* Subtle ambient light gradient */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-50 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-50 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
            Current Semester
          </span>
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight m-0">Overall Attendance</h2>
        </div>
        <AttendanceStatus percentage={overallPercentage} size="default" />
      </div>

      <div className="flex items-center gap-5 my-2">
        {/* Circular Progress Indicator with Dark Bold Percentage */}
        <div className="shrink-0">
          <CircularAttendanceProgress
            percentage={overallPercentage}
            size={120}
            strokeWidth={10}
            sublabel="Overall"
          />
        </div>

        {/* Detailed Metrics */}
        <div className="flex-1 grid grid-cols-1 gap-2.5">
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700">Present</span>
            </div>
            <span className="text-sm font-extrabold text-emerald-700 font-mono">{presentCount}</span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-rose-100 text-rose-700">
                <XCircle className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700">Absent</span>
            </div>
            <span className="text-sm font-extrabold text-rose-700 font-mono">{absentCount}</span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-indigo-100 text-indigo-700">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700">Total</span>
            </div>
            <span className="text-sm font-extrabold text-indigo-700 font-mono">{totalClasses}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-600 flex items-center gap-1.5 font-medium">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          Minimum requirement: <strong className="text-slate-900 font-bold">75%</strong>
        </span>
        <Link
          to="/attendance"
          className="text-indigo-600 font-bold hover:text-indigo-800 transition-colors"
        >
          View Breakdown →
        </Link>
      </div>
    </motion.div>
  );
}
