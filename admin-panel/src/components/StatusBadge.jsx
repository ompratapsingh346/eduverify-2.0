import React from 'react';

export default function StatusBadge({ status }) {
  const map = {
    active:    'bg-emerald-50 text-emerald-700 border-emerald-200',
    inactive:  'bg-slate-100 text-slate-500 border-slate-200',
    suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    on_leave:  'bg-amber-50 text-amber-700 border-amber-200',
    completed: 'bg-blue-50 text-blue-700 border-blue-200',
    warning:   'bg-amber-50 text-amber-700 border-amber-200',
    error:     'bg-rose-50 text-rose-700 border-rose-200',
    present:   'bg-emerald-50 text-emerald-700 border-emerald-200',
    absent:    'bg-rose-50 text-rose-700 border-rose-200',
    pending:   'bg-amber-50 text-amber-700 border-amber-200',
    info:      'bg-blue-50 text-blue-700 border-blue-200',
  };

  const label = {
    active: 'Active', inactive: 'Inactive', suspended: 'Suspended',
    on_leave: 'On Leave', completed: 'Completed', warning: 'Warning',
    error: 'Error', present: 'Present', absent: 'Absent',
    pending: 'Pending', info: 'Info',
  };

  const cls = map[status?.toLowerCase()] || map.inactive;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${cls}`}>
      {label[status?.toLowerCase()] || status}
    </span>
  );
}
