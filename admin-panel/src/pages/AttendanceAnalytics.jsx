import React, { useEffect, useState } from 'react';
import { AlertTriangle, Download, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import StatCard from '../components/StatCard';
import { PageHeader, Btn } from '../components/ui';
import { toast } from '../components/Toast';
import { getAttendanceAnalytics } from '../services/api';

export default function AttendanceAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => { getAttendanceAnalytics().then(r => { if (r.success) setData(r.data); }); }, []);

  if (!data) return <div className="flex items-center justify-center h-64"><p className="text-sm text-slate-400 font-medium">Loading analytics...</p></div>;

  return (
    <div className="space-y-6 page-enter">
      <PageHeader title="Attendance Analytics" subtitle="University-wide compliance insights">
        <Btn icon={Download} variant="secondary" onClick={() => toast({ type: 'info', message: 'Generating PDF report...' })}>Export Report</Btn>
      </PageHeader>

      {/* Summary stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Overall Rate" value={`${data.overall.rate}%`} icon={TrendingUp} color="emerald" index={0} />
        <StatCard label="Today" value={`${data.overall.today}%`} icon={TrendingUp} color="indigo" index={1} />
        <StatCard label="This Week" value={`${data.overall.thisWeek}%`} icon={TrendingUp} color="blue" index={2} />
        <StatCard label="This Month" value={`${data.overall.thisMonth}%`} icon={TrendingUp} color="amber" index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Trend */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900 m-0 mb-4">Attendance Trend — This Week</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.weeklyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={v => [`${v}%`, 'Rate']} />
              <Line type="monotone" dataKey="rate" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 4, fill: '#4f46e5', strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Department Comparison */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900 m-0 mb-4">Department Comparison</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.departmentComparison} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="dept" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={v => [`${v}%`, 'Rate']} />
              <Bar dataKey="rate" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Subject-wise */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-bold text-slate-900 m-0 mb-5">Subject-Wise Attendance</h3>
        <div className="space-y-3">
          {data.subjectAttendance.map(s => (
            <div key={s.code} className="grid grid-cols-[1fr_auto] gap-3 items-center">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 shrink-0">{s.code}</span>
                <span className="text-xs font-semibold text-slate-900 truncate">{s.subject}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-2 min-w-16">
                  <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${s.rate}%` }} />
                </div>
              </div>
              <span className="font-mono font-bold text-sm text-slate-900">{s.rate}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Defaulters */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <h3 className="text-sm font-bold text-slate-900 m-0">Students Below 75% Attendance</h3>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-50 text-rose-700 border border-rose-200">{data.defaulters.length}</span>
          </div>
        </div>
        <table className="w-full text-xs">
          <thead><tr className="border-b border-slate-100 bg-slate-50">
            <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase text-slate-400">Student</th>
            <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase text-slate-400">Enrollment</th>
            <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase text-slate-400">Attendance</th>
            <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase text-slate-400">Department</th>
          </tr></thead>
          <tbody>
            {data.defaulters.map((d, i) => (
              <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">{d.name}</td>
                <td className="px-4 py-3 font-mono text-indigo-700">{d.enrollment}</td>
                <td className="px-4 py-3 font-mono font-black text-rose-700">{d.attendance}%</td>
                <td className="px-4 py-3 text-slate-600">{d.dept}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
