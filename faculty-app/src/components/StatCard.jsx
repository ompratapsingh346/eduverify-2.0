import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ label, value, subtext, icon: Icon, color = 'indigo', index = 0 }) {
  const colorStyles = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs hover:shadow-xs transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 block mb-1">
            {label}
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
            {value}
          </div>
          {subtext && <p className="text-[11px] text-slate-500 mt-1 font-medium">{subtext}</p>}
        </div>

        {Icon && (
          <div className={`p-2.5 rounded-xl border ${colorStyles[color] || colorStyles.indigo} shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
