import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import TopHeader from '../components/TopHeader';
import AttendanceHistoryItem from '../components/AttendanceHistoryItem';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getAttendanceHistory } from '../services/api';
import { mockSubjects } from '../data/mockData';

export default function History() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'present', 'absent'
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [error, setError] = useState(null);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAttendanceHistory({
        status: statusFilter,
        subjectId: selectedSubject,
        month: selectedMonth,
      });
      if (res.success) {
        setRecords(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load history');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, selectedSubject, selectedMonth]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  return (
    <div className="flex flex-col min-h-screen">
      <TopHeader title="Attendance History" subtitle="Verified attendance timeline" showGreeting={false} />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex-1 shadow-xs">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({records.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('present')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === 'present'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Present
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('absent')}
              className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === 'absent'
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Absent
            </button>
          </div>

          {/* Filter Sheet / Modal Trigger */}
          <button
            type="button"
            onClick={() => setShowFilterModal(true)}
            className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:border-indigo-500/40 transition-all cursor-pointer relative shadow-xs"
            aria-label="Open filter sheet"
          >
            <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {(selectedSubject !== 'all' || selectedMonth !== 'all') && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full" />
            )}
          </button>
        </div>

        {/* Applied Filters summary chip */}
        {(selectedSubject !== 'all' || selectedMonth !== 'all') && (
          <div className="flex items-center gap-2 text-xs flex-wrap">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Active Filters:</span>
            {selectedSubject !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                {selectedSubject.toUpperCase()}
                <button
                  onClick={() => setSelectedSubject('all')}
                  className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedMonth !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                {selectedMonth}
                <button
                  onClick={() => setSelectedMonth('all')}
                  className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Records Timeline List */}
        {loading ? (
          <LoadingSkeleton type="history" count={6} />
        ) : error ? (
          <ErrorState onRetry={fetchRecords} />
        ) : records.length > 0 ? (
          <div className="space-y-2.5">
            {records.map((item, index) => (
              <AttendanceHistoryItem key={item.id} item={item} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No records found"
            description="Try changing the filter parameters to view earlier attendance logs."
            actionLabel="Reset All Filters"
            onAction={() => {
              setStatusFilter('all');
              setSelectedSubject('all');
              setSelectedMonth('all');
            }}
          />
        )}
      </div>

      {/* Filter Bottom Sheet / Modal */}
      <AnimatePresence>
        {showFilterModal && (
          <div className="fixed inset-0 z-50 bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full max-w-md bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight m-0 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Filter Attendance History
                </h3>
                <button
                  onClick={() => setShowFilterModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Subject Filter */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Filter by Subject
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => setSelectedSubject('all')}
                    className={`p-2 rounded-xl text-xs font-semibold border text-left cursor-pointer transition-all ${
                      selectedSubject === 'all'
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    All Subjects
                  </button>
                  {mockSubjects.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubject(sub.id)}
                      className={`p-2 rounded-xl text-xs font-semibold border text-left cursor-pointer transition-all truncate ${
                        selectedSubject === sub.id
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {sub.code} - {sub.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Month Filter */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Filter by Month
                </label>
                <div className="flex gap-2">
                  {['all', 'Aug', 'Jul', 'Jun'].map((month) => (
                    <button
                      key={month}
                      type="button"
                      onClick={() => setSelectedMonth(month)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                        selectedMonth === month
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {month === 'all' ? 'All Months' : `${month} 2026`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('all');
                    setSelectedMonth('all');
                    setShowFilterModal(false);
                  }}
                  className="flex-1 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilterModal(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 cursor-pointer shadow-md"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
