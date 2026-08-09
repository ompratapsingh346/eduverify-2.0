import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react';

let toastQueue = [];
let setToastsGlobal = null;

export function toast({ type = 'success', message, duration = 3500 }) {
  const id = Date.now() + Math.random();
  const item = { id, type, message };
  toastQueue = [...toastQueue, item];
  if (setToastsGlobal) setToastsGlobal([...toastQueue]);
  setTimeout(() => {
    toastQueue = toastQueue.filter(t => t.id !== id);
    if (setToastsGlobal) setToastsGlobal([...toastQueue]);
  }, duration);
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  setToastsGlobal = setToasts;

  const remove = (id) => {
    toastQueue = toastQueue.filter(t => t.id !== id);
    setToasts([...toastQueue]);
  };

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
    error:   <XCircle className="w-4 h-4 text-rose-600 shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
    info:    <Info className="w-4 h-4 text-blue-600 shrink-0" />,
  };

  const borders = {
    success: 'border-emerald-200 bg-white',
    error:   'border-rose-200 bg-white',
    warning: 'border-amber-200 bg-white',
    info:    'border-blue-200 bg-white',
  };

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium text-slate-800 max-w-sm ${borders[t.type] || borders.info}`}
          >
            {icons[t.type]}
            <span className="flex-1 text-xs leading-relaxed">{t.message}</span>
            <button type="button" onClick={() => remove(t.id)} className="text-slate-400 hover:text-slate-600 shrink-0 cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
