import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="fixed top-5 right-5 z-50 bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-700 flex items-center gap-3 max-w-sm"
      >
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>

        <div className="flex-1 overflow-hidden pr-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-emerald-400">{toast.title || '✓ Attendance Marked'}</span>
            <span className="text-[9px] font-mono font-semibold px-1 rounded bg-slate-800 text-slate-400">
              LIVE DEMO
            </span>
          </div>
          <p className="text-xs text-white font-bold truncate mt-0.5">{toast.name}</p>
          <p className="text-[11px] text-slate-400 font-mono">Roll No. {toast.roll} • {toast.time}</p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
