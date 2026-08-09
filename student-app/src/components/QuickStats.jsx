import React from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, CheckCircle2, XCircle } from 'lucide-react';

/**
 * 3 compact stat cards for high-level glance
 */
export default function QuickStats({ summary, className = '' }) {
  const thisMonthPct = summary?.thisMonthPercentage || 92.7;
  const present = summary?.thisMonthPresent || 38;
  const absent = summary?.thisMonthAbsent || 3;
  const total = summary?.thisMonthTotal || 41;

  const stats = [
    {
      label: 'This Month',
      value: `${thisMonthPct.toFixed(0)}%`,
      sub: 'Attendance',
      icon: CalendarCheck,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50/80 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20',
      valueColor: 'text-indigo-700 dark:text-indigo-300',
    },
    {
      label: 'Present',
      value: present,
      sub: `of ${total} classes`,
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20',
      valueColor: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: 'Absent',
      value: absent,
      sub: 'Unexcused',
      icon: XCircle,
      iconColor: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-50/80 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20',
      valueColor: 'text-rose-700 dark:text-rose-400',
    },
  ];

  return (
    <div className={`grid grid-cols-3 gap-2.5 ${className}`}>
      {stats.map((item, index) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.35 }}
            className={`rounded-2xl p-3 border ${item.bgColor} flex flex-col justify-between shadow-xs relative overflow-hidden`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">{item.label}</span>
              <Icon className={`w-3.5 h-3.5 ${item.iconColor}`} />
            </div>
            <div>
              <div className={`text-xl font-extrabold tracking-tight ${item.valueColor}`}>
                {item.value}
              </div>
              <span className="text-[10px] text-slate-500 font-medium">{item.sub}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
