import React, { useEffect, useState } from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { PageHeader } from '../components/ui';
import { getAuditLogs } from '../services/api';

const actionBadge = (action) => {
  const map = {
    START_ATTENDANCE:  'bg-blue-50 text-blue-700 border-blue-200',
    END_ATTENDANCE:    'bg-slate-100 text-slate-600 border-slate-200',
    MARK_ATTENDANCE:   'bg-emerald-50 text-emerald-700 border-emerald-200',
    CREATE_STUDENT:    'bg-indigo-50 text-indigo-700 border-indigo-200',
    UPDATE_TIMETABLE:  'bg-amber-50 text-amber-700 border-amber-200',
    ASSIGN_FACULTY:    'bg-purple-50 text-purple-700 border-purple-200',
    LOGIN:             'bg-slate-100 text-slate-500 border-slate-200',
  };
  return <span className={`px-1.5 py-0.5 text-[10px] font-mono font-bold rounded border ${map[action] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>{action}</span>;
};

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => { getAuditLogs({ search, action: actionFilter }).then(r => { if (r.success) setLogs(r.data); }); }, [search, actionFilter]);

  const columns = [
    { key: 'timestamp', label: 'Timestamp', width: 155, render: v => <span className="font-mono text-[11px] text-slate-500">{v}</span> },
    { key: 'user', label: 'User', render: (v, row) => <div><p className="font-semibold text-slate-900">{v}</p><span className="text-[10px] font-mono text-slate-400">{row.userId}</span></div> },
    { key: 'action', label: 'Action', width: 180, render: v => actionBadge(v) },
    { key: 'entity', label: 'Entity', width: 140, render: v => <span className="text-slate-600">{v}</span> },
    { key: 'details', label: 'Details', render: v => <span className="text-xs text-slate-500 truncate block max-w-xs">{v}</span> },
    { key: 'ip', label: 'IP', width: 120, render: v => <span className="font-mono text-[11px] text-slate-400">{v}</span> },
  ];

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title="Audit Logs" subtitle="User actions and system event trail" />

      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-xl border border-slate-200">
        <input type="text" placeholder="Search by user or details..." value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500" />
        <select value={actionFilter} onChange={e => setActionFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none">
          <option value="all">All Actions</option>
          <option value="START_ATTENDANCE">START_ATTENDANCE</option>
          <option value="END_ATTENDANCE">END_ATTENDANCE</option>
          <option value="MARK_ATTENDANCE">MARK_ATTENDANCE</option>
          <option value="CREATE_STUDENT">CREATE_STUDENT</option>
          <option value="UPDATE_TIMETABLE">UPDATE_TIMETABLE</option>
          <option value="ASSIGN_FACULTY">ASSIGN_FACULTY</option>
          <option value="LOGIN">LOGIN</option>
        </select>
      </div>

      <DataTable columns={columns} data={logs} emptyMessage="No log entries match your search"
        onRowClick={row => setSelectedLog(row)} pageSize={12} />

      <Modal isOpen={!!selectedLog} onClose={() => setSelectedLog(null)} title="Log Detail" size="md">
        {selectedLog && (
          <div className="space-y-0 divide-y divide-slate-100">
            {[['Timestamp', selectedLog.timestamp], ['User', selectedLog.user], ['User ID', selectedLog.userId], ['Action', selectedLog.action], ['Entity', selectedLog.entity], ['Details', selectedLog.details], ['IP Address', selectedLog.ip]].map(([l,v]) => (
              <div key={l} className="grid grid-cols-[140px_1fr] gap-2 py-3 text-xs">
                <span className="font-semibold text-slate-500">{l}</span>
                <span className={`text-slate-900 ${['Timestamp','User ID','IP Address'].includes(l) ? 'font-mono' : 'font-medium'}`}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
