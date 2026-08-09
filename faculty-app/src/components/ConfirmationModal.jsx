import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Play, Check, X, ShieldAlert } from 'lucide-react';

export default function ConfirmationModal({
  isOpen = false,
  type = 'start', // 'start' or 'end'
  title,
  description,
  details = {},
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  const isStart = type === 'start';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-md bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-xl ${
                  isStart ? 'bg-indigo-50 text-indigo-700' : 'bg-rose-50 text-rose-700'
                }`}
              >
                {isStart ? <Play className="w-5 h-5 fill-current" /> : <AlertTriangle className="w-5 h-5" />}
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight m-0">
                {title || (isStart ? 'Start Attendance Session?' : 'End Attendance Session?')}
              </h3>
            </div>

            <button
              type="button"
              onClick={onCancel}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Details Box */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            {details.batch && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Class & Batch:</span>
                <span className="font-bold text-slate-900">{details.batch} {details.section && `• ${details.section}`}</span>
              </div>
            )}
            {details.subject && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Subject:</span>
                <span className="font-bold text-indigo-700">{details.subject}</span>
              </div>
            )}
            {details.room && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Classroom:</span>
                <span className="font-bold text-slate-900">{details.room}</span>
              </div>
            )}
            {details.students && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Students Enrolled:</span>
                <span className="font-bold text-slate-900">{details.students}</span>
              </div>
            )}
            {details.present !== undefined && (
              <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                <span className="text-emerald-700 font-semibold">Present Count:</span>
                <span className="font-extrabold text-emerald-700">{details.present} Students</span>
              </div>
            )}
            {details.absent !== undefined && (
              <div className="flex items-center justify-between">
                <span className="text-rose-700 font-semibold">Absent / Unmarked:</span>
                <span className="font-extrabold text-rose-700">{details.absent} Students</span>
              </div>
            )}
          </div>

          {/* Warning Note */}
          <p className="text-xs text-slate-600 leading-relaxed m-0">
            {description ||
              (isStart
                ? 'Once started, students can scan the QR code and verify their biometric attendance.'
                : 'Students will no longer be able to mark attendance after the session ends.')}
          </p>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {cancelLabel}
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className={`flex-1 py-2.5 px-4 rounded-xl text-white text-xs font-bold transition-all shadow-sm cursor-pointer ${
                isStart
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'
                  : 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/25'
              }`}
            >
              {confirmLabel || (isStart ? 'Start Session' : 'End Attendance')}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
