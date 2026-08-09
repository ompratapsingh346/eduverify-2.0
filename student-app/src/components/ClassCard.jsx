import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, CheckCircle, Radio, User } from 'lucide-react';
import PrimaryButton from './PrimaryButton';

export default function ClassCard({ classItem, onMarkAttendance }) {
  const navigate = useNavigate();
  const {
    code,
    fullName,
    time,
    room,
    faculty,
    status = 'upcoming', // 'open', 'upcoming', 'completed'
    markedAt,
  } = classItem;

  const statusConfigs = {
    open: {
      badgeText: 'Attendance Open',
      badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      dotClass: 'bg-emerald-500',
      borderClass: 'border-emerald-500/40 bg-white dark:bg-slate-900/90 shadow-emerald-500/10',
      isLive: true,
    },
    upcoming: {
      badgeText: 'Upcoming',
      badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
      dotClass: 'bg-slate-500',
      borderClass: 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs',
      isLive: false,
    },
    completed: {
      badgeText: 'Completed ✓',
      badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
      dotClass: 'bg-indigo-400',
      borderClass: 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 opacity-90',
      isLive: false,
    },
  };

  const config = statusConfigs[status] || statusConfigs.upcoming;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-4 border transition-all ${config.borderClass} shadow-md`}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 font-mono">
              {code}
            </span>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight m-0">
              {fullName}
            </h3>
          </div>
        </div>

        {/* State Badge */}
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.badgeClass}`}
        >
          {config.isLive && (
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          )}
          {config.badgeText}
        </span>
      </div>

      {/* Time and Location Details */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 my-3">
        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
          <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="font-medium truncate">{time}</span>
        </div>
        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
          <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="font-medium truncate">{room}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800/60 text-xs">
        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          {faculty}
        </span>

        {status === 'open' && (
          <PrimaryButton
            size="sm"
            variant="primary"
            icon={Radio}
            onClick={onMarkAttendance || (() => navigate('/attendance/mark'))}
            className="shadow-md shadow-indigo-600/30"
          >
            Mark Attendance
          </PrimaryButton>
        )}

        {status === 'completed' && (
          <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            Recorded ({markedAt || 'Present'})
          </span>
        )}

        {status === 'upcoming' && (
          <span className="text-slate-500 dark:text-slate-400 text-xs font-medium">Session not started</span>
        )}
      </div>
    </motion.div>
  );
}
