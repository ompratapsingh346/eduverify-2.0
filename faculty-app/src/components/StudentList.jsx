import React, { useState } from 'react';
import { Search, Filter, Users } from 'lucide-react';
import StudentAttendanceRow from './StudentAttendanceRow';
import EmptyState from './EmptyState';

export default function StudentList({ students = [], recentlyMarkedStudentId }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'present', 'absent', 'verifying'

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.roll.toLowerCase().includes(search.toLowerCase()) ||
      (student.enrollment && student.enrollment.toLowerCase().includes(search.toLowerCase()));

    if (filter === 'all') return matchesSearch;
    return matchesSearch && student.status === filter;
  });

  const presentCount = students.filter((s) => s.status === 'present').length;
  const absentCount = students.filter((s) => s.status === 'absent').length;
  const verifyingCount = students.filter((s) => s.status === 'verifying').length;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header with Search and Filter Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight m-0">Live Student Activity</h3>
            <p className="text-xs text-slate-500 font-medium">Real-time attendance & identity validation</p>
          </div>
        </div>

        {/* Search Input & Status Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student or roll..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/20"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'all' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({students.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('present')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'present' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Present ({presentCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('verifying')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'verifying' ? 'bg-white text-amber-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Verifying ({verifyingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('absent')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                filter === 'absent' ? 'bg-white text-rose-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Absent ({absentCount})
            </button>
          </div>
        </div>
      </div>

      {/* Table Body */}
      <div className="overflow-x-auto">
        {filteredStudents.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                <th className="py-2.5 px-4">Student</th>
                <th className="py-2.5 px-3">Roll No</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Verification Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student, index) => (
                <StudentAttendanceRow
                  key={student.id}
                  student={student}
                  index={index}
                  isRecentlyMarked={student.id === recentlyMarkedStudentId}
                />
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8">
            <EmptyState
              title="No students match this filter"
              description="Try selecting a different status pill or clearing the search query."
              actionLabel="Reset Search & Filters"
              onAction={() => {
                setSearch('');
                setFilter('all');
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
