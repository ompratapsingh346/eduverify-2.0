import React, { useEffect, useState } from 'react';
import { Radio, User, MapPin, Users } from 'lucide-react';
import { PageHeader, Btn } from '../components/ui';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import { getAttendanceSessions } from '../services/api';
import { mockAttendanceRecords } from '../data/mockData';
import StatusBadge from '../components/StatusBadge';

export default function LiveSessions() {
  const [sessions, setSessions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const load = () => { getAttendanceSessions().then(r => { if (r.success) setSessions(r.data); }); };
  useEffect(() => { load(); const interval = setInterval(load, 10000); return () => clearInterval(interval); }, []);

  const filtered = filter === 'all' ? sessions : sessions.filter(s => s.status === filter);
  const activeSessions = sessions.filter(s => s.status === 'active');
  const totalStudents = sessions.reduce((acc, s) => acc + s.total, 0);
  const avgRate = sessions.length ? Math.round(sessions.reduce((acc, s) => acc + s.rate, 0) / sessions.length) : 0;

  const mockLiveStudents = mockAttendanceRecords.slice(0, 6);

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title="Live Attendance Sessions" subtitle={`${activeSessions.length} active sessions across campus`} />

      {/* Mini stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-emerald-700 font-mono">{activeSessions.length}</p>
          <p className="text-xs text-emerald-600 font-semibold mt-0.5">Active Sessions</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-slate-900 font-mono">{totalStudents.toLocaleString()}</p>
          <p className="text-xs text-slate-600 font-semibold mt-0.5">Total Students</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-indigo-700 font-mono">{avgRate}%</p>
          <p className="text-xs text-indigo-600 font-semibold mt-0.5">Avg Rate</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['all', 'active', 'completed'].map(f => (
          <button key={f} type="button" onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer transition-all ${filter===f?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-700'}`}>
            {f === 'all' ? `All (${sessions.length})` : f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      {/* Session cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(s => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 hover:border-slate-300 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">{s.subject}</p>
                <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">{s.code}</span>
              </div>
              {s.status === 'active' ? (
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />
                  LIVE
                </span>
              ) : (
                <StatusBadge status="completed" />
              )}
            </div>

            <div className="space-y-1 text-xs text-slate-500">
              <div className="flex items-center gap-1.5"><User className="w-3 h-3" /><span>{s.faculty}</span></div>
              <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /><span>{s.room} • {s.classBatch} {s.section}</span></div>
              <div className="flex items-center gap-1.5"><Radio className="w-3 h-3" /><span>Started: {s.startedAt}</span></div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span className="flex items-center gap-1"><Users className="w-3 h-3" />{s.present}/{s.total} Present</span>
                <span className="font-mono font-black text-indigo-700">{s.rate}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className={`h-2 rounded-full ${s.rate >= 85 ? 'bg-emerald-500' : s.rate >= 70 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${s.rate}%` }} />
              </div>
            </div>

            <Btn size="sm" variant="outline" onClick={() => setSelected(s)} className="w-full justify-center">Monitor Session</Btn>
          </div>
        ))}
      </div>

      {/* Session Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.subject} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[['Class', `${selected.classBatch} / ${selected.section}`], ['Faculty', selected.faculty], ['Room', selected.room], ['Started At', selected.startedAt]].map(([l,v]) => (
                <div key={l} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <p className="text-slate-500 font-medium">{l}</p>
                  <p className="font-bold text-slate-900 mt-0.5">{v}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-3">
              {[['Present', selected.present, 'emerald'], ['Absent', selected.absent, 'rose'], ['Pending', selected.pending, 'amber'], ['Total', selected.total, 'slate']].map(([l,v,c]) => (
                <div key={l} className={`text-center p-3 rounded-xl bg-${c}-50 border border-${c}-200`}>
                  <p className={`text-xl font-black text-${c}-700 font-mono`}>{v}</p>
                  <p className={`text-[11px] text-${c}-600 font-semibold`}>{l}</p>
                </div>
              ))}
            </div>

            <div className="w-full bg-slate-100 rounded-full h-3">
              <div className="h-3 rounded-full bg-indigo-600" style={{ width: `${selected.rate}%` }} />
            </div>

            <p className="text-xs text-slate-400 font-medium text-center">Admin monitoring only. Faculty controls session end.</p>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                <p className="text-xs font-bold text-slate-700">Recent Student Logs</p>
              </div>
              <table className="w-full text-xs">
                <thead><tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-4 py-2 text-left text-[10px] font-bold uppercase text-slate-400">Student</th>
                  <th className="px-4 py-2 text-left text-[10px] font-bold uppercase text-slate-400">Status</th>
                  <th className="px-4 py-2 text-left text-[10px] font-bold uppercase text-slate-400">Marked At</th>
                  <th className="px-4 py-2 text-left text-[10px] font-bold uppercase text-slate-400">Method</th>
                </tr></thead>
                <tbody>
                  {mockLiveStudents.map((r, i) => (
                    <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{r.student}</td>
                      <td className="px-4 py-2.5"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{r.markedAt}</td>
                      <td className="px-4 py-2.5 text-slate-400">{r.method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
