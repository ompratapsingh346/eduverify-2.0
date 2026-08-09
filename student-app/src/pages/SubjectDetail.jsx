import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  TrendingUp,
} from 'lucide-react';
import { CircularAttendanceProgress } from '../components/AttendanceProgress';
import AttendanceStatus from '../components/AttendanceStatus';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { getSubjectAttendance } from '../services/api';

export default function SubjectDetail() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await getSubjectAttendance(subjectId);
        if (res.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error(err);
        setError('Could not load subject details');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [subjectId]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen p-4 space-y-4">
        <div className="h-10 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
        <LoadingSkeleton type="attendance" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-4 min-h-screen">
        <button
          onClick={() => navigate('/attendance')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Attendance
        </button>
        <ErrorState onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const { subject, history = [] } = data;
  const {
    code,
    name,
    faculty,
    room,
    percentage,
    present,
    absent,
    total,
    threshold = 75,
    safeMargin,
    classesNeededFor75,
  } = subject;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top sticky navigation bar */}
      <header className="sticky top-0 z-30 w-full glass-panel border-b border-slate-200 dark:border-slate-800/80 px-4 py-3 sm:px-5 flex items-center justify-between">
        <button
          onClick={() => navigate('/attendance')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900/90 text-xs font-bold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:text-indigo-600 dark:hover:text-white transition-all cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="text-right">
          <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">{code}</span>
        </div>
      </header>

      {/* Main Subject Content */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-5 border border-indigo-500/20 shadow-xl relative overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 font-mono">
                {code}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5 mb-0">
                {name}
              </h1>
            </div>
            <AttendanceStatus percentage={percentage} size="default" />
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-4">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {faculty}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {room}
            </span>
          </div>

          {/* Metric circle & counts */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800/80 my-3 shadow-xs">
            <div className="shrink-0">
              <CircularAttendanceProgress
                percentage={percentage}
                size={100}
                strokeWidth={9}
                sublabel="Subject"
              />
            </div>

            <div className="flex-1 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 block">Present</span>
                <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">{present}</span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 block">Absent</span>
                <span className="text-base font-extrabold text-rose-600 dark:text-rose-400">{absent}</span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 block">Total</span>
                <span className="text-base font-extrabold text-indigo-700 dark:text-indigo-300">{total}</span>
              </div>
            </div>
          </div>

          {/* Threshold Safety Calculation */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 text-xs shadow-xs">
            <div className="flex items-center justify-between font-semibold mb-1.5">
              <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Minimum Required: <strong className="text-slate-900 dark:text-white">{threshold}%</strong>
              </span>
              {safeMargin >= 0 ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">You are safe by {safeMargin.toFixed(1)}%</span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-bold">Need {classesNeededFor75} classes for 75%</span>
              )}
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed m-0">
              {safeMargin >= 0
                ? `You can safely miss ${subject.safeClassesCanMiss || 2} upcoming classes without falling below the mandatory 75% threshold.`
                : `You are currently below 75%. You must attend the next ${classesNeededFor75} consecutive sessions to regain good standing.`}
            </p>
          </div>
        </motion.div>

        {/* Attendance History Timeline */}
        <section aria-label="Session Log History" className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight m-0 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>August 2026 Session Log</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{history.length} Records</span>
          </div>

          <div className="space-y-2.5">
            {history.map((record, index) => {
              const isPresent = record.status === 'present';
              return (
                <motion.div
                  key={record.id || index}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04, duration: 0.2 }}
                  className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800/80 text-xs shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                        isPresent
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {isPresent ? '✓' : '✕'}
                    </div>

                    <div>
                      <div className="font-bold text-slate-900 dark:text-white tracking-tight">{record.date}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                        <span>{record.time}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isPresent
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/25'
                      }`}
                    >
                      {isPresent ? 'Present' : 'Absent'}
                    </span>
                    {isPresent && (
                      <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">QR + Face Verified</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
