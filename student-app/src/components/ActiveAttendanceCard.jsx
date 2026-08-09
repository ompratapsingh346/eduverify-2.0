import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Radio, ShieldCheck } from 'lucide-react';
import PrimaryButton from './PrimaryButton';
import { useCountdown } from '../hooks/useCountdown';

/**
 * Active Attendance Card - Prominent Live CTA
 */
export default function ActiveAttendanceCard({ session, className = '' }) {
  const navigate = useNavigate();
  const initialSeconds = session?.timeRemainingSeconds || 522;
  const { formatted } = useCountdown(initialSeconds);

  if (!session || !session.isOpen) return null;

  return (
    <motion.div
      initial={{ scale: 0.96, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={`relative rounded-3xl p-5 bg-gradient-to-br from-indigo-900/90 via-indigo-950/95 to-slate-950 text-white border-2 border-indigo-500/50 shadow-2xl shadow-indigo-600/30 overflow-hidden ${className}`}
    >
      {/* Animated subtle glow */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/15 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-indigo-500/20 rounded-full blur-2xl" />

      {/* Header with Live Pulsing Badge */}
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-xs font-bold tracking-wide shadow-sm">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="uppercase tracking-wider text-[11px]">ATTENDANCE OPEN</span>
        </div>

        {/* Real-time Countdown */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/70 text-xs font-semibold text-amber-300">
          <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span className="text-[11px] text-slate-300">Closes in</span>
          <span className="font-mono text-xs font-bold text-amber-400">{formatted}</span>
        </div>
      </div>

      {/* Subject Information */}
      <div className="relative z-10 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight m-0">
              {session.subjectName || 'Database Management System'}
            </h2>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-300">
              <span className="font-medium text-indigo-300">{session.cohort || 'CSE-7 • Section A'}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                {session.room || 'Room 204'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs py-2 px-3 rounded-2xl bg-slate-900/90 border border-slate-800/90">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-[10px]">
              PS
            </div>
            <span className="text-slate-300 font-medium">Faculty: {session.faculty || 'Prof. Sharma'}</span>
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Geofence
          </span>
        </div>
      </div>

      {/* Primary Action Button (1-Tap Mark Attendance) */}
      <div className="relative z-10">
        <PrimaryButton
          variant="pulse"
          size="lg"
          fullWidth
          icon={Radio}
          onClick={() => navigate('/attendance/mark')}
          className="shadow-xl shadow-indigo-600/40 py-3.5 text-sm sm:text-base tracking-wide uppercase font-bold"
        >
          MARK ATTENDANCE NOW
        </PrimaryButton>
      </div>
    </motion.div>
  );
}
