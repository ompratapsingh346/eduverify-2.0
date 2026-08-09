import React from 'react';
import { motion } from 'framer-motion';

/**
 * Circular and Linear Progress Indicator for Attendance (Light Theme High-Contrast)
 */
export function CircularAttendanceProgress({
  percentage = 0,
  size = 140,
  strokeWidth = 11,
  showValue = true,
  sublabel = 'OVERALL',
  className = '',
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let strokeColor = '#059669'; // Emerald >= 75%
  let trailGlow = 'rgba(5, 150, 105, 0.2)';
  if (percentage < 65) {
    strokeColor = '#dc2626'; // Red
    trailGlow = 'rgba(220, 38, 38, 0.2)';
  } else if (percentage < 75) {
    strokeColor = '#d97706'; // Amber
    trailGlow = 'rgba(217, 119, 6, 0.2)';
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Track Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Animated Active Progress Track */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 4px ${trailGlow})` }}
        />
      </svg>

      {showValue && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-col items-center"
          >
            {/* High-Contrast Bold Percentage */}
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
              {percentage.toFixed(1)}%
            </span>
            {sublabel && (
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                {sublabel}
              </span>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}

export function LinearAttendanceProgress({ percentage = 0, height = 'h-2.5', className = '' }) {
  let barColor = 'bg-emerald-500';
  if (percentage < 65) {
    barColor = 'bg-rose-500';
  } else if (percentage < 75) {
    barColor = 'bg-amber-500';
  }

  return (
    <div className={`w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200 ${className}`}>
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${height}`}>
        <motion.div
          className={`h-full rounded-full shadow-xs transition-all duration-500 ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
