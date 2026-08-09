import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ label, value, subtext, icon: Icon, color = 'indigo', trend, index = 0 }) {
  const colors = {
    indigo:  { bg: 'bg-indigo-50',  text: 'text-indigo-700',  border: 'border-indigo-200', val: 'text-indigo-700' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', val: 'text-emerald-700' },
    blue:    { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    val: 'text-blue-700' },
    amber:   { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   val: 'text-amber-700' },
    rose:    { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',    val: 'text-rose-700' },
    slate:   { bg: 'bg-slate-100',  text: 'text-slate-600',   border: 'border-slate-200',   val: 'text-slate-800' },
  };
  const c = colors[color] || colors.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      className="bg-white rounded-xl p-5 border border-slate-200 hover:border-slate-300 transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">{label}</p>
          <p className={`text-2xl font-black tracking-tight mt-1 font-mono ${c.val}`}>{value}</p>
          {subtext && <p className="text-[11px] text-slate-400 mt-0.5 font-medium">{subtext}</p>}
          {trend && <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">{trend}</p>}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg border ${c.bg} ${c.border} shrink-0`}>
            <Icon className={`w-5 h-5 ${c.text}`} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
