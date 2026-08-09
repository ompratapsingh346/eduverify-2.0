import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Calendar } from 'lucide-react';

export default function ReportCard({ reports }) {
  const { overview, weeklyTrend = [], subjectPerformance = [] } = reports || {};

  return (
    <div className="space-y-6">
      {/* Top 4 Glance Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Average Attendance
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">
            {overview?.averageAttendance || 91.4}%
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+2.4% this semester</span>
          </span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Sessions This Month
          </span>
          <div className="text-2xl sm:text-3xl font-black text-indigo-700 font-mono">
            {overview?.sessionsThisMonth || 42}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1">Across 4 assigned courses</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Students Tracked
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {overview?.studentsTracked || 184}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1">Active verified accounts</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Classes Taught
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {overview?.classesTaught || 4}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1">CSE Dept • Semester 5-7</span>
        </div>
      </div>

      {/* Analytics Charts & Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly Trend Bar Representation */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight m-0">Weekly Attendance Rate</h3>
              <p className="text-xs text-slate-500 font-medium">Daily verified presence breakdown</p>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
              Avg 92%
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {weeklyTrend.map((item, index) => (
              <div key={item.day} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>{item.day}</span>
                  <span className="font-mono">{item.percentage}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200">
                  <motion.div
                    className="h-full rounded-full bg-indigo-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ delay: index * 0.1, duration: 0.7 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Subject Performance Ranking */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight m-0">Subject-Wise Performance</h3>
              <p className="text-xs text-slate-500 font-medium">Compliance against mandatory 75% rule</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              All &gt; 75%
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {subjectPerformance.map((sub, index) => (
              <div key={sub.code} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-indigo-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {sub.code}
                    </span>
                    <span className="font-bold text-slate-900 truncate max-w-[180px]">{sub.name}</span>
                  </div>
                  <span className="font-black text-slate-900 font-mono">{sub.rate}%</span>
                </div>

                <div className="w-full bg-white rounded-full h-2 overflow-hidden border border-slate-200">
                  <motion.div
                    className="h-full rounded-full bg-emerald-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${sub.rate}%` }}
                    transition={{ delay: index * 0.1, duration: 0.6 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
