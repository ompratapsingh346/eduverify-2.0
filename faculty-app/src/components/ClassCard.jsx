import React from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, Users, ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';

export default function ClassCard({ classItem, onStartAttendance, onViewClass, index = 0 }) {
  const navigate = useNavigate();
  const {
    code,
    name,
    batch,
    section,
    time,
    room,
    studentsCount = 45,
    status = 'UPCOMING',
    canStart = false,
    presentCount,
    attendanceRate,
    color,
    sessionId = 'SESSION-001',
  } = classItem;

  const isNow = status === 'NOW';
  const isCompleted = status === 'COMPLETED';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className={`rounded-2xl p-5 border transition-all ${
        isNow
          ? 'bg-white border-indigo-500/50 shadow-md ring-2 ring-indigo-500/10'
          : 'bg-white border-slate-200 shadow-2xs hover:shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-10 rounded-full" style={{ backgroundColor: color || '#4f46e5' }} />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-indigo-700">{code}</span>
              <span className="text-xs font-semibold text-slate-500">{batch} • {section}</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight m-0">{name}</h3>
          </div>
        </div>

        <StatusBadge status={status} />
      </div>

      {/* Metadata Schedule & Room */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 py-3 border-y border-slate-100 text-xs text-slate-600">
        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50">
          <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span className="font-medium truncate">{time}</span>
        </div>

        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50">
          <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span className="font-medium truncate">{room}</span>
        </div>

        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 col-span-2 sm:col-span-1">
          <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span className="font-medium truncate">{studentsCount} Students Enrolled</span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 flex items-center justify-between gap-3 pt-1">
        {isCompleted ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Attendance: {presentCount} / {studentsCount} ({attendanceRate})</span>
          </div>
        ) : (
          <div className="text-xs text-slate-500 font-medium">
            {isNow ? '🟢 Active Lecture Slot — Ready to Verify' : 'Starts at scheduled slot'}
          </div>
        )}

        <div className="flex items-center gap-2">
          {canStart || isNow ? (
            <button
              type="button"
              onClick={() => {
                if (onStartAttendance) {
                  onStartAttendance(classItem);
                } else {
                  navigate(`/attendance/start?class=${classItem.id || 'cse-7-a'}`);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-all cursor-pointer shadow-sm shadow-indigo-600/20 active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>START ATTENDANCE</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (onViewClass) {
                  onViewClass(classItem);
                } else {
                  navigate('/classes');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
            >
              <span>View Class</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
