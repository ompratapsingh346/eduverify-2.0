import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import TopHeader from '../components/TopHeader';
import SubjectAttendanceCard from '../components/SubjectAttendanceCard';
import AttendanceCard from '../components/AttendanceCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getAttendance } from '../services/api';

export default function Attendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'warning'
  const [error, setError] = useState(null);

  const fetchAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAttendance();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Unable to load attendance records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <TopHeader title="My Attendance" subtitle="Subject-wise breakdown" showGreeting={false} />
        <LoadingSkeleton type="attendance" count={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen">
        <TopHeader title="My Attendance" subtitle="Subject-wise breakdown" showGreeting={false} />
        <div className="p-4">
          <ErrorState onRetry={fetchAttendanceData} />
        </div>
      </div>
    );
  }

  const { summary, subjects = [] } = data || {};

  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch =
      subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subject.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subject.shortName.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterType === 'warning') {
      return matchesSearch && subject.percentage < 75;
    }
    return matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen">
      <TopHeader title="My Attendance" subtitle="Subject-wise breakdown" showGreeting={false} />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Top Overall Card */}
        <section aria-label="Overall Semester Progress">
          <AttendanceCard summary={summary} />
        </section>

        {/* Search & Filter Header */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight m-0">
              Subjects ({subjects.length})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Min. 75% required</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search subject or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-xs"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-white dark:bg-slate-900/90 p-1 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  filterType === 'all'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilterType('warning')}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  filterType === 'warning'
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                &lt;75%
              </button>
            </div>
          </div>
        </div>

        {/* Subjects List */}
        <section aria-label="Subject List" className="space-y-3">
          {filteredSubjects.length > 0 ? (
            filteredSubjects.map((subject, index) => (
              <SubjectAttendanceCard key={subject.id} subject={subject} index={index} />
            ))
          ) : (
            <EmptyState
              title="No subjects found"
              description="No subjects matched your filter criteria."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setFilterType('all');
              }}
            />
          )}
        </section>
      </div>
    </div>
  );
}
