import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message = 'Unable to load attendance data', onRetry }) {
  return (
    <div className="p-8 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center justify-center my-4 shadow-xs">
      <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-3">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h3 className="text-sm font-bold text-slate-900 mb-1">System Notice</h3>
      <p className="text-xs text-slate-500 max-w-xs mb-4">{message}</p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
