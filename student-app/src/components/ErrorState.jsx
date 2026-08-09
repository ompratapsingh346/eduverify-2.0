import React from 'react';
import { AlertOctagon, RotateCw } from 'lucide-react';
import { motion } from 'framer-motion';
import PrimaryButton from './PrimaryButton';

export default function ErrorState({
  title = 'Something went wrong',
  description = "We couldn't load your attendance data right now. Please check your network and try again.",
  onRetry,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-3xl p-8 border border-rose-500/30 bg-gradient-to-b from-rose-950/20 to-slate-900/60 text-center flex flex-col items-center justify-center my-6 ${className}`}
    >
      <div className="w-16 h-16 rounded-3xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 mb-4 shadow-lg shadow-rose-500/10">
        <AlertOctagon className="w-8 h-8 stroke-[1.8]" />
      </div>

      <h3 className="text-lg font-bold text-white tracking-tight m-0 mb-1">{title}</h3>
      <p className="text-xs text-slate-400 max-w-xs leading-relaxed mb-5">{description}</p>

      {onRetry && (
        <PrimaryButton
          variant="outline"
          size="md"
          icon={RotateCw}
          onClick={onRetry}
          className="border-rose-500/40 text-rose-300 hover:bg-rose-950/40"
        >
          Try Again
        </PrimaryButton>
      )}
    </motion.div>
  );
}
