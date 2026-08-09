import React from 'react';
import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'No items found',
  description = 'There are no active records matching your criteria.',
  icon: CustomIcon,
  actionLabel,
  onAction,
  className = '',
}) {
  const Icon = CustomIcon || Inbox;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-3xl p-8 border border-slate-200 bg-white text-center flex flex-col items-center justify-center my-4 shadow-2xs ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-indigo-600 mb-3.5 shadow-inner">
        <Icon className="w-7 h-7 stroke-[1.8]" />
      </div>

      <h3 className="text-base font-bold text-slate-900 tracking-tight m-0 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 max-w-xs leading-relaxed mb-4">{description}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
