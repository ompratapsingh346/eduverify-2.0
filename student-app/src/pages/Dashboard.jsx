import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight } from 'lucide-react';
import TopHeader from '../components/TopHeader';
import AttendanceCard from '../components/AttendanceCard';
import ActiveAttendanceCard from '../components/ActiveAttendanceCard';
import ClassCard from '../components/ClassCard';
import QuickStats from '../components/QuickStats';
import LowAttendanceAlert from '../components/LowAttendanceAlert';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { getStudentDashboard } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getStudentDashboard();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <TopHeader />
        <LoadingSkeleton type="dashboard" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen">
        <TopHeader />
        <div className="p-4">
          <ErrorState onRetry={fetchDashboardData} />
        </div>
      </div>
    );
  }

  const { summary, activeSession, todayClasses, lowAttendanceAlert } = data || {};

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Header with greeting, theme switch & notification bell */}
      <TopHeader />

      {/* Main scrollable body */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Active Attendance Session - High Visibility 1-Tap CTA */}
        {activeSession && activeSession.isOpen && (
          <section aria-label="Active Attendance Session">
            <ActiveAttendanceCard session={activeSession} />
          </section>
        )}

        {/* Overall Attendance Card with circular progress */}
        <section aria-label="Overall Attendance Overview">
          <AttendanceCard summary={summary} />
        </section>

        {/* Quick Stats Grid */}
        <section aria-label="Quick Attendance Stats">
          <QuickStats summary={summary} />
        </section>

        {/* Low Attendance Notice (if any subject < 75%) */}
        {lowAttendanceAlert && (
          <section aria-label="Attendance Warning Alert">
            <LowAttendanceAlert subject={lowAttendanceAlert} />
          </section>
        )}

        {/* Today's Classes List with different interactive states */}
        <section aria-label="Today's Classes" className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-1">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight m-0">Today's Classes</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </p>
            </div>
            <Link
              to="/timetable"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {todayClasses && todayClasses.length > 0 ? (
              todayClasses.map((cls) => (
                <ClassCard
                  key={cls.id}
                  classItem={cls}
                  onMarkAttendance={() => navigate('/attendance/mark')}
                />
              ))
            ) : (
              <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                No classes scheduled for today.
              </div>
            )}
          </div>
        </section>

        {/* Today's Schedule Quick Peek Card */}
        <section aria-label="Schedule Preview" className="pt-2">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight m-0">
                  Weekly Timetable
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Check full room locations and slots</p>
              </div>
            </div>

            <Link
              to="/timetable"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-500/20 transition-all"
            >
              <span>Schedule</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
