import React from 'react';
import { motion } from 'framer-motion';

/**
 * Modern touch-optimized button with subtle feedback
 */
export default function PrimaryButton({
  children,
  onClick,
  variant = 'primary', // 'primary', 'secondary', 'outline', 'danger', 'pulse'
  size = 'md', // 'sm', 'md', 'lg', 'full'
  disabled = false,
  icon: Icon,
  className = '',
  type = 'button',
  fullWidth = false,
}) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-2xl transition-all select-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const sizeStyles = {
    sm: 'px-3 py-2 text-xs gap-1.5',
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-5 py-3.5 text-base gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-indigo-600 to-blue-600 text-white hover:from-indigo-500 hover:to-blue-500 active:from-indigo-700 active:to-blue-700 shadow-lg shadow-indigo-600/25 border border-indigo-400/30',
    pulse:
      'bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-600 text-white shadow-xl shadow-indigo-600/30 border border-indigo-400/40 relative overflow-hidden',
    secondary:
      'bg-slate-800 text-slate-100 hover:bg-slate-700 active:bg-slate-800/80 border border-slate-700 shadow-sm',
    outline:
      'bg-transparent text-indigo-400 border border-indigo-500/40 hover:bg-indigo-950/40 active:bg-indigo-900/50',
    danger:
      'bg-rose-600/20 text-rose-300 border border-rose-500/30 hover:bg-rose-600/30 active:bg-rose-600/40',
    ghost:
      'bg-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white',
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      whileHover={{ scale: disabled ? 1 : 1.01 }}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.primary} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {Icon && <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />}
      <span>{children}</span>
    </motion.button>
  );
}
