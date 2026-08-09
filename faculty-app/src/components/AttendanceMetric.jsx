import React from 'react';
import { CheckCircle2, XCircle, Clock, Users } from 'lucide-react';

export default function AttendanceMetric({ present = 32, absent = 5, verifying = 8, total = 45 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {/* PRESENT */}
      <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 shadow-2xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700">PRESENT</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        </div>
        <div className="text-2xl font-black text-emerald-700 font-mono">{present}</div>
        <span className="text-[10px] text-emerald-600 font-medium">Verified in session</span>
      </div>

      {/* ABSENT */}
      <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200 text-rose-900 shadow-2xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-rose-700">ABSENT</span>
          <XCircle className="w-4 h-4 text-rose-600" />
        </div>
        <div className="text-2xl font-black text-rose-700 font-mono">{absent}</div>
        <span className="text-[10px] text-rose-600 font-medium">Unexcused</span>
      </div>

      {/* VERIFYING */}
      <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 shadow-2xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700">VERIFYING</span>
          <Clock className="w-4 h-4 text-amber-600 animate-spin" />
        </div>
        <div className="text-2xl font-black text-amber-700 font-mono">{verifying}</div>
        <span className="text-[10px] text-amber-600 font-medium">In radar / face scan</span>
      </div>

      {/* TOTAL */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 shadow-2xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">TOTAL</span>
          <Users className="w-4 h-4 text-slate-500" />
        </div>
        <div className="text-2xl font-black text-slate-900 font-mono">{total}</div>
        <span className="text-[10px] text-slate-500 font-medium">Class enrollment</span>
      </div>
    </div>
  );
}
