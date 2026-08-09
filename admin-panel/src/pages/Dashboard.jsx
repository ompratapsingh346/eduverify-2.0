import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, GraduationCap, Layers, BookOpen, TrendingUp, Radio, UserCheck, AlertTriangle, CheckCircle2, Info, Clock, ChevronRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import StatCard from '../components/StatCard';
import { getDashboard } from '../services/api';

const weeklyData = [
  { day: 'Mon', rate: 92 }, { day: 'Tue', rate: 95 }, { day: 'Wed', rate: 88 },
  { day: 'Thu', rate: 94 }, { day: 'Fri', rate: 91 },
];

const deptData = [
  { dept: 'Computer Science', code: 'CSE', rate: 92 },
  { dept: 'Business Admin', code: 'MBA', rate: 91 },
  { dept: 'Electrical Engg', code: 'EE', rate: 90 },
  { dept: 'Mechanical Engg', code: 'ME', rate: 88 },
  { dept: 'Civil Engg', code: 'CE', rate: 86 },
];

const activityIcons = { success: CheckCircle2, warning: AlertTriangle, info: Info };
const activityColors = { success: 'text-emerald-600', warning: 'text-amber-600', info: 'text-blue-600' };

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboard().then(r => { if (r.success) setData(r.data); });
  }, []);

  const sessions = data?.activeSessions || [];
  const activity = data?.recentActivity || [];

  return (
    <div className="space-y-6 page-enter">
      {/* Welcome banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-xl border border-slate-200 px-6 py-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight m-0">Good Morning, Administrator 👋</h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">University Overview — Thursday, 8 August 2026</p>
        </div>
        <button onClick={() => navigate('/attendance/live')} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all cursor-pointer shadow-sm">
          <Radio className="w-3.5 h-3.5" />
          <span>View Live Sessions</span>
        </button>
      </div>

      {/* Stat rows */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Students" value="4,280" subtext="Enrolled & active" icon={GraduationCap} color="indigo" index={0} />
        <StatCard label="Faculty" value="186" subtext="Teaching staff" icon={Users} color="blue" index={1} />
        <StatCard label="Classes" value="124" subtext="Across all departments" icon={Layers} color="slate" index={2} />
        <StatCard label="Subjects" value="312" subtext="All courses" icon={BookOpen} color="emerald" index={3} />
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Today's Attendance" value="91.6%" subtext="University average" icon={TrendingUp} color="emerald" index={0} />
        <StatCard label="Active Sessions" value="18" subtext="Live right now" icon={Radio} color="amber" index={1} />
        <StatCard label="Present Today" value="3,842" subtext="Students verified" icon={UserCheck} color="blue" index={2} />
        <StatCard label="Attendance Alerts" value="47" subtext="Below 75% threshold" icon={AlertTriangle} color="rose" index={3} />
      </div>

      {/* Charts + Department row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly attendance chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 m-0">University Attendance Trend</h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Daily attendance rate this week</p>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">Avg 92%</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={v => [`${v}%`, 'Rate']} />
              <Line type="monotone" dataKey="rate" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 4, fill: '#4f46e5', strokeWidth: 0 }} activeDot={{ r: 6, fill: '#4f46e5' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Department attendance */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900 m-0 mb-4">Attendance by Department</h3>
          <div className="space-y-3">
            {deptData.map((d) => (
              <div key={d.code}>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>{d.dept}</span>
                  <span className="font-mono font-bold text-slate-900">{d.rate}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="h-2 rounded-full bg-indigo-600 transition-all" style={{ width: `${d.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live sessions + Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Active live sessions */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 m-0">Live Attendance Sessions</h3>
            <button onClick={() => navigate('/attendance/live')} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer">
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sessions.map(s => (
              <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{s.subject}</p>
                    <p className="text-[11px] text-slate-500">{s.classBatch} • {s.faculty}</p>
                  </div>
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />
                    ACTIVE
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>{s.present}/{s.total} Present</span>
                    <span className="font-mono font-bold text-indigo-700">{s.rate}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${s.rate}%` }} />
                  </div>
                </div>
                <button onClick={() => navigate('/attendance/live')} className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer">Monitor →</button>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900 m-0 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {activity.map(item => {
              const Icon = activityIcons[item.type] || Info;
              return (
                <div key={item.id} className="flex items-start gap-2.5">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${activityColors[item.type] || 'text-blue-600'}`} />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-700 font-medium leading-snug">{item.message}</p>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
