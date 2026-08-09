import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  QrCode,
  Users,
  TrendingUp,
  Clock,
  Sparkles,
  Calendar,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import TopBar from '../components/TopBar';
import StatCard from '../components/StatCard';
import ClassCard from '../components/ClassCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { getFacultyDashboard } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getFacultyDashboard();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load faculty dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <TopBar />
        <LoadingSkeleton type="dashboard" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen">
        <TopBar />
        <div className="p-6">
          <ErrorState onRetry={fetchDashboard} />
        </div>
      </div>
    );
  }

  const { faculty, stats, todayClasses = [], activeSession, recentHistory = [] } = data || {};

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Top Header */}
      <TopBar />

      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Welcome Greeting Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs"
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Good Morning, {faculty?.name || 'Professor'} 👋
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 font-medium">
              <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                {faculty?.employeeId}
              </span>
              <span>•</span>
              <span>{faculty?.department} Department</span>
              <span>•</span>
              <span className="text-slate-700 font-semibold">Thursday, 8 August 2026</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/attendance/start')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 active:scale-95 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Start New Attendance</span>
            </button>
          </div>
        </motion.div>

        {/* Top 4 Statistics Grid */}
        <section aria-label="Faculty Attendance Metrics">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              label="Today's Classes"
              value={stats?.todayClasses || 4}
              subtext="4 scheduled sessions"
              icon={BookOpen}
              color="indigo"
              index={0}
            />
            <StatCard
              label="Attendance Sessions"
              value={stats?.attendanceSessions || 3}
              subtext="1 live, 2 completed"
              icon={QrCode}
              color="blue"
              index={1}
            />
            <StatCard
              label="Students Present"
              value={stats?.studentsPresent || 126}
              subtext="Verified in lectures"
              icon={Users}
              color="emerald"
              index={2}
            />
            <StatCard
              label="Average Attendance"
              value={`${stats?.averageAttendance || 91.4}%`}
              subtext="+2.4% compliance"
              icon={TrendingUp}
              color="amber"
              index={3}
            />
          </div>
        </section>

        {/* Live Active Session Quick Alert Banner (if active) */}
        {activeSession && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 text-white shadow-lg shadow-emerald-600/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shrink-0">
                <Sparkles className="w-6 h-6 animate-spin text-emerald-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950">
                    ATTENDANCE ACTIVE NOW
                  </span>
                  <span className="text-xs font-mono text-emerald-100">{activeSession.room}</span>
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight mt-0.5 m-0">
                  {activeSession.subjectName} ({activeSession.classBatch})
                </h3>
                <p className="text-xs text-emerald-100 mt-0.5">
                  {activeSession.present} of {activeSession.totalStudents} students verified
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/attendance/session/${activeSession.sessionId}`)}
              className="px-5 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-emerald-50 transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
            >
              Open Live Control Room →
            </button>
          </motion.div>
        )}

        {/* Today's Classes Section (Primary Focus) */}
        <section aria-label="Today's Classes Schedule" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight m-0">Today's Classes</h2>
              <p className="text-xs text-slate-500 font-medium">Lectures & practical attendance roster</p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/classes')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>View All Assigned Classes</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {todayClasses.map((classItem, index) => (
              <ClassCard
                key={classItem.id}
                classItem={classItem}
                index={index}
                onStartAttendance={() => navigate(`/attendance/start?class=${classItem.id}`)}
                onViewClass={() => navigate('/classes')}
              />
            ))}
          </div>
        </section>

        {/* Recent Attendance Session Logs */}
        <section aria-label="Recent Session History" className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 tracking-tight m-0">
              Recent Attendance History
            </h2>
            <button
              type="button"
              onClick={() => navigate('/attendance/history')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Full History Table</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Present / Total</th>
                    <th className="py-3 px-4">Attendance Rate</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentHistory.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900">
                        {item.date} • <span className="text-slate-500">{item.time}</span>
                      </td>
                      <td className="py-3 px-4 font-bold text-indigo-700">{item.subject}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{item.classBatch}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {item.present} / {item.total}
                      </td>
                      <td className="py-3 px-4 font-mono font-extrabold text-emerald-700">{item.rate}</td>
                      <td className="py-3 px-4 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
