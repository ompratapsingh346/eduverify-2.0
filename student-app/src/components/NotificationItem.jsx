import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotificationItem({ notification, index = 0, onMarkRead }) {
  const { id, type, title, message, time, isUnread } = notification;

  const configs = {
    attendance_marked: {
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
      bgColor: 'bg-emerald-500/15 border-emerald-500/30',
      dotColor: 'bg-emerald-400',
    },
    attendance_reminder: {
      icon: Clock,
      iconColor: 'text-amber-400',
      bgColor: 'bg-amber-500/15 border-amber-500/30',
      dotColor: 'bg-amber-400',
    },
    attendance_warning: {
      icon: AlertTriangle,
      iconColor: 'text-rose-400',
      bgColor: 'bg-rose-500/15 border-rose-500/30',
      dotColor: 'bg-rose-400',
    },
    system_alert: {
      icon: Bell,
      iconColor: 'text-indigo-400',
      bgColor: 'bg-indigo-500/15 border-indigo-500/30',
      dotColor: 'bg-indigo-400',
    },
  };

  const config = configs[type] || configs.system_alert;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      onClick={() => onMarkRead && onMarkRead(id)}
      className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
        isUnread
          ? 'bg-slate-900/90 border-indigo-500/30 shadow-md shadow-indigo-500/5'
          : 'bg-slate-900/50 border-slate-800/80 opacity-80 hover:opacity-100'
      }`}
    >
      {isUnread && (
        <span className="absolute top-3.5 right-3.5 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500" />
        </span>
      )}

      <div className="flex items-start gap-3">
        <div className={`p-2.5 rounded-xl border ${config.bgColor} ${config.iconColor} shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>

        <div className="flex-1 pr-4">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className="text-sm font-bold text-white tracking-tight m-0">{title}</h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{message}</p>
          <span className="text-[11px] text-slate-500 font-medium mt-2 inline-block">
            {time}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
