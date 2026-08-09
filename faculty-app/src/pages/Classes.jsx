import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Search,
  Users,
  Clock,
  MapPin,
  TrendingUp,
  X,
  Play,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import TopBar from '../components/TopBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getClasses } from '../services/api';

export default function Classes() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState(null);
  const [error, setError] = useState(null);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getClasses();
      if (res.success) {
        setClasses(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const filtered = classes.filter((cls) => {
    const q = search.toLowerCase();
    return (
      cls.subject.toLowerCase().includes(q) ||
      cls.shortName.toLowerCase().includes(q) ||
      cls.batch.toLowerCase().includes(q) ||
      cls.code.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <TopBar title="My Classes & Assigned Courses" subtitle="Class rosters and student compliance lists" />

      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Header with Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight m-0">Assigned Courses ({classes.length})</h2>
            <p className="text-xs text-slate-500 font-medium">Department of Computer Science & Engineering</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by subject or batch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/20 shadow-2xs"
            />
          </div>
        </div>

        {/* Classes Grid */}
        {loading ? (
          <LoadingSkeleton count={4} />
        ) : error ? (
          <ErrorState onRetry={fetchClasses} />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((cls, index) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs hover:shadow-md transition-all space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {cls.code} • {cls.batch}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight mt-1.5 m-0">{cls.subject}</h3>
                    <p className="text-xs text-slate-500 font-medium">{cls.section} • Semester {cls.semester}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-700 font-mono block">
                      Avg: {cls.averageAttendance}%
                    </span>
                    <span className="text-[10px] text-slate-400">Attendance</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{cls.studentsCount} Students</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{cls.room}</span>
                  </div>

                  <div className="col-span-2 flex items-center gap-1.5 pt-1 border-t border-slate-200/60">
                    <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{cls.schedule}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedClass(cls)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer text-center"
                  >
                    View Class Details
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/attendance/start?class=${cls.id}`)}
                    className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Attendance</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No classes matched your query"
            description="Try changing your search parameters or check department assignments."
            actionLabel="Reset Search"
            onAction={() => setSearch('')}
          />
        )}
      </div>

      {/* Class Details Modal */}
      <AnimatePresence>
        {selectedClass && (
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
                    {selectedClass.batch} • {selectedClass.section}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight mt-1 mb-0">
                    {selectedClass.subject}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedClass(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats overview */}
              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 font-medium">Enrolled Students</span>
                  <div className="text-base font-bold text-slate-900 font-mono mt-0.5">
                    {selectedClass.studentsCount} Students
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Average Attendance</span>
                  <div className="text-base font-bold text-emerald-700 font-mono mt-0.5">
                    {selectedClass.averageAttendance}%
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Classroom</span>
                  <div className="text-base font-bold text-indigo-700 font-mono mt-0.5">
                    {selectedClass.room}
                  </div>
                </div>
              </div>

              {/* Student Roster List */}
              <div className="space-y-2">
                <h4 className="text-xs uppercase font-bold text-slate-500 tracking-wider">
                  Enrolled Students Compliance
                </h4>

                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 font-mono border-b border-slate-200">
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3">Roll</th>
                        <th className="py-2.5 px-3">Attendance</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedClass.students || []).map((st) => (
                        <tr key={st.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-bold text-slate-900">{st.name}</td>
                          <td className="py-2.5 px-3 font-mono text-indigo-700">Roll {st.roll}</td>
                          <td className="py-2.5 px-3 font-mono font-extrabold text-slate-900">{st.attendance}%</td>
                          <td className="py-2.5 px-3 text-right">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                st.status === 'good'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {st.status === 'good' ? 'Good Standing' : 'Below 75%'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedClass(null)}
                  className="py-2 px-4 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const id = selectedClass.id;
                    setSelectedClass(null);
                    navigate(`/attendance/start?class=${id}`);
                  }}
                  className="py-2 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Attendance For This Class</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
