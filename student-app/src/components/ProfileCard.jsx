import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function ProfileCard({ student }) {
  const {
    name = 'Om Pratap Singh',
    enrollment = '220XXXX',
    rollNumber = '07',
    shortCourse = 'B.Tech CSE',
    semester = 7,
    section = 'A',
    avatar,
    cgpa = '8.92',
  } = student || {};

  return (
    <div className="glass-card rounded-3xl p-5 border border-indigo-500/20 shadow-xl relative overflow-hidden text-center">
      {/* Background glow banner */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-r from-indigo-600/30 via-blue-600/20 to-purple-600/30 -z-10" />

      {/* Avatar with status ring */}
      <div className="relative inline-block mt-4 mb-3">
        <div className="w-24 h-24 rounded-3xl overflow-hidden ring-4 ring-white dark:ring-slate-900 border-2 border-indigo-500/50 shadow-2xl p-1 bg-white dark:bg-slate-900">
          <img
            src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
            alt={name}
            className="w-full h-full object-cover rounded-2xl"
          />
        </div>
        <div className="absolute -bottom-1 -right-1 p-1 bg-emerald-500 text-white dark:text-slate-950 rounded-xl shadow-lg border-2 border-white dark:border-slate-950">
          <ShieldCheck className="w-4 h-4" />
        </div>
      </div>

      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight m-0">{name}</h2>
      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">Verified Student Account</p>

      {/* Badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-3 mb-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
          {shortCourse}
        </span>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
          Semester {semester}
        </span>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
          Section {section}
        </span>
      </div>

      {/* Academic Highlights Grid */}
      <div className="grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 text-left">
        <div>
          <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400">Roll No</span>
          <div className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-0.5">{rollNumber}</div>
        </div>
        <div>
          <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400">Enrollment</span>
          <div className="text-sm font-bold text-indigo-700 dark:text-indigo-300 font-mono mt-0.5">{enrollment}</div>
        </div>
        <div>
          <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400">CGPA</span>
          <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">{cgpa}</div>
        </div>
      </div>
    </div>
  );
}
