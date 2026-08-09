import React from 'react';

/**
 * Reusable Status Badge with high contrast semantic colors
 */
export default function StatusBadge({ status = 'present', label, size = 'sm' }) {
  const normalized = status.toLowerCase();

  let styles = 'bg-slate-100 text-slate-700 border-slate-200';
  let dotColor = 'bg-slate-500';
  let text = label || status;

  if (normalized === 'present' || normalized === 'active' || normalized === 'now' || normalized === 'good') {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold';
    dotColor = 'bg-emerald-500';
    if (!label) text = normalized === 'now' ? 'LIVE NOW' : 'PRESENT';
  } else if (normalized === 'absent' || normalized === 'failed' || normalized === 'critical') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
    dotColor = 'bg-rose-500';
    if (!label) text = 'ABSENT';
  } else if (normalized === 'verifying' || normalized === 'warning' || normalized === 'pending') {
    styles = 'bg-amber-50 text-amber-700 border-amber-200 font-semibold';
    dotColor = 'bg-amber-500';
    if (!label) text = 'VERIFYING';
  } else if (normalized === 'completed') {
    styles = 'bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold';
    dotColor = 'bg-indigo-500';
    if (!label) text = 'COMPLETED';
  } else if (normalized === 'upcoming') {
    styles = 'bg-blue-50 text-blue-700 border-blue-200 font-semibold';
    dotColor = 'bg-blue-500';
    if (!label) text = 'UPCOMING';
  } else if (normalized === 'not_marked') {
    styles = 'bg-slate-100 text-slate-600 border-slate-200 font-medium';
    dotColor = 'bg-slate-400';
    if (!label) text = 'NOT MARKED';
  }

  const sizeClasses = size === 'xs'
    ? 'px-2 py-0.5 text-[10px]'
    : size === 'md'
    ? 'px-3 py-1.5 text-xs'
    : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border shadow-2xs transition-all uppercase tracking-wider font-mono ${sizeClasses} ${styles}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor} ${normalized === 'now' || normalized === 'verifying' ? 'animate-ping' : ''}`} />
      <span>{text}</span>
    </span>
  );
}
