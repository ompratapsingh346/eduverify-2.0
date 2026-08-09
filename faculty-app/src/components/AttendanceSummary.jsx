import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, ArrowRight, Home, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AttendanceSummary({ session, onClose }) {
  const navigate = useNavigate();

  const {
    subjectName = 'Database Management System',
    classBatch = 'CSE-7',
    section = 'Section A',
    totalStudents = 45,
    present = 32,
    absent = 5,
    pending = 8,
    room = 'Room 204',
  } = session || {};

  const rate = totalStudents > 0 ? ((present / totalStudents) * 100).toFixed(1) : '71.1';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-lg mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-5"
    >
      {/* Icon & Title */}
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mb-3 shadow-sm">
          <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
        </div>

        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider mb-1">
          Session Finalized
        </span>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight m-0">
          Attendance Completed
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-1">
          {subjectName} • {classBatch} ({section})
        </p>
      </div>

      {/* Metric Breakdown Card */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500">Total Enrolled</span>
          <div className="text-xl font-black text-slate-900 font-mono mt-0.5">{totalStudents}</div>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-emerald-700">Present</span>
          <div className="text-xl font-black text-emerald-700 font-mono mt-0.5">{present}</div>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-rose-700">Absent</span>
          <div className="text-xl font-black text-rose-700 font-mono mt-0.5">{absent}</div>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500">Attendance Rate</span>
          <div className="text-xl font-black text-indigo-700 font-mono mt-0.5">{rate}%</div>
        </div>
      </div>

      {/* Security & Record Note */}
      <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 flex items-center justify-between text-left">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Official audit record generated for {room}</span>
        </div>
        <span className="font-mono text-[10px] font-bold text-indigo-600">EV-LOG-2026</span>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/attendance/history')}
          className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <History className="w-3.5 h-3.5" />
          <span>View Session Details</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    </motion.div>
  );
}
