import React from 'react';
import { motion } from 'framer-motion';
import { Check, ShieldCheck, ArrowRight, MapPin, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PrimaryButton from './PrimaryButton';

export default function AttendanceSuccess({
  subjectName = 'Database Management System',
  subjectCode = 'DBMS (CS701)',
  timestamp = '10:42 AM',
  previousPercentage = 82.0,
  updatedPercentage = 86.4,
  room = 'Room 204',
  onClose,
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="p-6 text-center flex flex-col items-center justify-center max-w-sm mx-auto"
    >
      {/* Animated Glowing Checkmark */}
      <div className="relative mb-5">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 p-1 shadow-2xl shadow-emerald-500/40 flex items-center justify-center"
        >
          <div className="w-full h-full rounded-full bg-white dark:bg-slate-950 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.25, type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Check className="w-12 h-12 text-emerald-600 dark:text-emerald-400 stroke-[3]" />
            </motion.div>
          </div>
        </motion.div>

        {/* Ambient Ring */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.4, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
          className="absolute inset-0 rounded-full border-2 border-emerald-400/50 pointer-events-none"
        />
      </div>

      {/* Success Badge */}
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
        <ShieldCheck className="w-3.5 h-3.5" />
        Verified & Recorded
      </span>

      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight m-0 mb-1">
        Attendance Marked!
      </h2>
      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-5">
        Your attendance has been cryptographically validated and logged to your official record.
      </p>

      {/* Subject and Session Details Card */}
      <div className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-left space-y-3 mb-5 shadow-inner">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 font-mono">{subjectCode}</span>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight m-0">{subjectName}</h4>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Recorded at {timestamp}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{room}</span>
          </div>
        </div>

        {/* Percentage Update Delta */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Your Attendance:</span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 line-through">
              {previousPercentage.toFixed(1)}%
            </span>
            <ArrowRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
              {updatedPercentage.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="w-full space-y-2">
        <PrimaryButton
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => {
            if (onClose) onClose();
            navigate('/attendance');
          }}
        >
          View Attendance
        </PrimaryButton>

        <button
          onClick={() => {
            if (onClose) onClose();
            navigate('/');
          }}
          className="w-full py-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    </motion.div>
  );
}
