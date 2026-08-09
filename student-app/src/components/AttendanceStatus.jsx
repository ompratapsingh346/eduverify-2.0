import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

/**
 * Dynamic AttendanceStatus component
 * Evaluates attendance percentage and renders distinct badge styles
 */
export default function AttendanceStatus({ percentage, size = 'default', showIcon = true, className = '' }) {
  let status = 'good_standing';
  if (percentage < 65) {
    status = 'critical';
  } else if (percentage < 75) {
    status = 'warning';
  }

  const configs = {
    good_standing: {
      label: 'Good Standing',
      shortLabel: 'Good',
      icon: CheckCircle2,
      dotBg: 'bg-emerald-500',
      badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
      glow: 'shadow-emerald-500/10',
    },
    warning: {
      label: 'Attendance Warning',
      shortLabel: 'Warning',
      icon: AlertTriangle,
      dotBg: 'bg-amber-500',
      badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
      glow: 'shadow-amber-500/10',
    },
    critical: {
      label: 'Attendance Critical',
      shortLabel: 'Critical',
      icon: AlertCircle,
      dotBg: 'bg-rose-500',
      badgeBg: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
      glow: 'shadow-rose-500/10',
    },
  };

  const current = configs[status];
  const IconComponent = current.icon;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-medium gap-1',
    default: 'px-2.5 py-1 text-xs font-semibold gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm font-semibold gap-2',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${current.badgeBg} ${sizeClasses[size]} ${current.glow} shadow-sm backdrop-blur-md transition-all ${className}`}
    >
      <span className="relative flex h-2 w-2">
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${current.dotBg}`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${current.dotBg}`} />
      </span>
      {showIcon && <IconComponent className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
      <span>{size === 'sm' ? current.shortLabel : current.label}</span>
    </span>
  );
}
