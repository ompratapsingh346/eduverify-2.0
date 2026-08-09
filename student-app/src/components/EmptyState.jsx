import React from 'react';
import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';
import PrimaryButton from './PrimaryButton';

export default function EmptyState({
  title = 'No records found',
  description = 'There are currently no items matching your criteria.',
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
      className={`rounded-3xl p-8 border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/40 text-center flex flex-col items-center justify-center my-4 shadow-xs ${className}`}
    >
      <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 shadow-inner">
        <Icon className="w-8 h-8 stroke-[1.7]" />
      </div>

      <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight m-0 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed mb-4">{description}</p>

      {actionLabel && (
        <PrimaryButton size="sm" variant="outline" onClick={onAction}>
          {actionLabel}
        </PrimaryButton>
      )}
    </motion.div>
  );
}
