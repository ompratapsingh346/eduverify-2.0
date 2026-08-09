import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, UserCheck, ShieldCheck } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function StudentAttendanceRow({ student, index = 0, isRecentlyMarked = false }) {
  const { name, roll, enrollment, status = 'present', markedAt, method, avatar } = student;

  const isPresent = status === 'present';
  const isVerifying = status === 'verifying';

  return (
    <motion.tr
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      className={`border-b border-slate-100 transition-colors ${
        isRecentlyMarked
          ? 'bg-emerald-50/80 font-medium'
          : isPresent
          ? 'hover:bg-slate-50/80'
          : isVerifying
          ? 'bg-amber-50/40'
          : 'hover:bg-slate-50/50'
      }`}
    >
      {/* Student Identity */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl overflow-hidden ring-1 ring-slate-200 bg-slate-100 shrink-0">
            {avatar ? (
              <img src={avatar} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-slate-600 text-xs">
                {name.charAt(0)}
              </div>
            )}
            {isPresent && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
            )}
          </div>

          <div>
            <div className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">{name}</div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
              Enrollment: {enrollment || '220XXXX'}
            </div>
          </div>
        </div>
      </td>

      {/* Roll Number */}
      <td className="py-3 px-3 text-xs font-mono font-bold text-indigo-700">
        Roll {roll}
      </td>

      {/* Attendance Status Badge */}
      <td className="py-3 px-3">
        <StatusBadge status={status} size="xs" />
      </td>

      {/* Verification Method / Time */}
      <td className="py-3 px-4 text-right">
        <div className="text-xs font-mono font-medium text-slate-800 flex items-center justify-end gap-1.5">
          {isPresent ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>{markedAt || '10:42 AM'}</span>
            </>
          ) : isVerifying ? (
            <>
              <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
              <span className="text-amber-700">{markedAt}</span>
            </>
          ) : (
            <span className="text-slate-400">—</span>
          )}
        </div>

        {method && (
          <div className="text-[10px] text-slate-500 flex items-center justify-end gap-1 mt-0.5">
            <ShieldCheck className="w-3 h-3 text-indigo-500" />
            <span>{method}</span>
          </div>
        )}
      </td>
    </motion.tr>
  );
}
