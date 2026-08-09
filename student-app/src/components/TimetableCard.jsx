import React from 'react';
import { Clock, MapPin, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TimetableCard({ item, index = 0, isActiveSlot = false }) {
  const { time, subject, subjectFull, room, faculty, code, color } = item;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      className={`rounded-2xl p-4 border transition-all ${
        isActiveSlot
          ? 'bg-gradient-to-r from-indigo-900/90 via-indigo-950 to-slate-950 text-white border-indigo-500/50 shadow-xl shadow-indigo-600/20 relative overflow-hidden'
          : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
      }`}
    >
      {isActiveSlot && (
        <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider rounded-bl-xl flex items-center gap-1 shadow-md">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
          Active Now
        </div>
      )}

      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-8 rounded-full"
            style={{ backgroundColor: color || '#6366f1' }}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold font-mono ${isActiveSlot ? 'text-indigo-300' : 'text-indigo-600 dark:text-indigo-300'}`}>
                {code}
              </span>
              <span className={`text-xs font-medium ${isActiveSlot ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                {subject}
              </span>
            </div>
            <h4 className={`text-sm sm:text-base font-bold tracking-tight m-0 leading-tight ${isActiveSlot ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
              {subjectFull || subject}
            </h4>
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t text-xs ${isActiveSlot ? 'border-slate-800/70 text-slate-300' : 'border-slate-200 dark:border-slate-800/70 text-slate-600 dark:text-slate-300'}`}>
        <div className={`flex items-center gap-1.5 p-1.5 rounded-lg ${isActiveSlot ? 'bg-slate-950/50' : 'bg-slate-50 dark:bg-slate-950/50'}`}>
          <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span className="font-mono font-medium truncate">{time}</span>
        </div>

        <div className={`flex items-center gap-1.5 p-1.5 rounded-lg ${isActiveSlot ? 'bg-slate-950/50' : 'bg-slate-50 dark:bg-slate-950/50'}`}>
          <MapPin className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span className="font-medium truncate">{room}</span>
        </div>
      </div>

      <div className={`mt-2 text-[11px] flex items-center gap-1.5 px-1 ${isActiveSlot ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}`}>
        <User className="w-3 h-3 text-slate-400 dark:text-slate-500" />
        <span className="truncate">Faculty: {faculty}</span>
      </div>
    </motion.div>
  );
}
