import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  Search,
  Filter,
  Calendar,
  BookOpen,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  ChevronRight,
  Eye,
} from 'lucide-react';
import TopBar from '../components/TopBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getAttendanceHistory } from '../services/api';
import { mockLiveStudents } from '../data/mockData';

export default function AttendanceHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAttendanceHistory({
        subject: subjectFilter,
        status: statusFilter,
      });
      if (res.success) {
        setRecords(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load attendance history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [subjectFilter, statusFilter]);

  const filteredRecords = records.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.subject.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q) ||
      r.classBatch.toLowerCase().includes(q) ||
      r.date.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <TopBar title="Attendance History" subtitle="Archived lecture logs & student compliance" />

      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Search & Filter Suite */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight m-0">Historical Sessions</h3>
                <p className="text-xs text-slate-500 font-medium">Search and filter past verified records</p>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search subject, date, or class..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/20"
              />
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500 font-medium">Filter Subject:</span>
            {['all', 'DBMS', 'JAVA', 'OS', 'CN'].map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`px-3 py-1 rounded-xl font-semibold transition-all cursor-pointer ${
                  subjectFilter === sub
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {sub.toUpperCase()}
              </button>
            ))}

            <span className="text-slate-300 mx-1">|</span>

            <span className="text-slate-500 font-medium">Status:</span>
            {['all', 'ACTIVE', 'COMPLETED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-xl font-semibold transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* History Table */}
        {loading ? (
          <LoadingSkeleton count={5} />
        ) : error ? (
          <ErrorState onRetry={fetchHistory} />
        ) : filteredRecords.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Present / Total</th>
                    <th className="py-3 px-4">Attendance Rate</th>
                    <th className="py-3 px-4">Classroom</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedRecord(item)}
                      className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-900">
                        {item.date}
                        <span className="block text-[10px] text-slate-400 font-sans">{item.time}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-indigo-700 block">{item.subject}</span>
                        <span className="text-[10px] font-mono text-slate-500">{item.code}</span>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {item.classBatch} • {item.section}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {item.present} / {item.total}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-700">
                        {item.rate}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {item.room}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800">
                          <span>Details</span>
                          <Eye className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <EmptyState
            title="No attendance records found"
            description="Try selecting different filters or clearing the search box."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setSubjectFilter('all');
              setStatusFilter('all');
            }}
          />
        )}
      </div>

      {/* Session Details Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                    {selectedRecord.code} • {selectedRecord.date}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight mt-1 mb-0">
                    {selectedRecord.subject}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {selectedRecord.classBatch} ({selectedRecord.section}) • {selectedRecord.room}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Summary stats */}
              <div className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 font-medium">Present</span>
                  <div className="text-lg font-bold text-emerald-700 font-mono mt-0.5">
                    {selectedRecord.present}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Absent</span>
                  <div className="text-lg font-bold text-rose-700 font-mono mt-0.5">
                    {selectedRecord.absent}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Total</span>
                  <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
                    {selectedRecord.total}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Rate</span>
                  <div className="text-lg font-bold text-indigo-700 font-mono mt-0.5">
                    {selectedRecord.rate}
                  </div>
                </div>
              </div>

              {/* Student breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs uppercase font-bold text-slate-500 tracking-wider">
                  Verified Student Log
                </h4>

                <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-56 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 font-mono border-b border-slate-200">
                        <th className="py-2 px-3">Student Name</th>
                        <th className="py-2 px-3">Roll</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3 text-right">Marked At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockLiveStudents.map((st) => (
                        <tr key={st.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                          <td className="py-2 px-3 font-bold text-slate-900">{st.name}</td>
                          <td className="py-2 px-3 font-mono text-indigo-700">Roll {st.roll}</td>
                          <td className="py-2 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                st.status === 'present'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {st.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-slate-500">{st.markedAt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="py-2 px-4 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
