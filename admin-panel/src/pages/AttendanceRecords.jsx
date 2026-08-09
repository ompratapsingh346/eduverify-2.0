import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { PageHeader, Btn } from '../components/ui';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getAttendanceRecords } from '../services/api';

export default function AttendanceRecords() {
  const [records, setRecords] = useState([]);
  const [all, setAll] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { getAttendanceRecords().then(r => { if (r.success) { setAll(r.data); setRecords(r.data); } }); }, []);

  useEffect(() => {
    let data = [...all];
    if (search) data = data.filter(r => r.student.toLowerCase().includes(search.toLowerCase()) || r.enrollment.includes(search));
    if (statusFilter !== 'all') data = data.filter(r => r.status === statusFilter);
    if (subjectFilter !== 'all') data = data.filter(r => r.subject === subjectFilter);
    setRecords(data);
  }, [all, search, statusFilter, subjectFilter]);

  const columns = [
    { key: 'date', label: 'Date', width: 110, render: v => <span className="font-mono text-slate-600">{v}</span> },
    { key: 'student', label: 'Student', sortable: true, render: v => <span className="font-semibold text-slate-900">{v}</span> },
    { key: 'enrollment', label: 'Enrollment', width: 120, render: v => <span className="font-mono text-indigo-700">{v}</span> },
    { key: 'classBatch', label: 'Class', width: 100 },
    { key: 'subject', label: 'Subject', render: v => <span className="font-semibold text-indigo-700">{v}</span> },
    { key: 'faculty', label: 'Faculty' },
    { key: 'status', label: 'Status', width: 90 },
    { key: 'markedAt', label: 'Marked At', width: 110, render: v => <span className="font-mono text-slate-500">{v}</span> },
    { key: 'method', label: 'Method', render: v => <span className="text-[11px] text-slate-400">{v}</span> },
  ];

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title="Attendance Records" subtitle="Historical attendance data">
        <Btn icon={Download} variant="secondary" onClick={() => toast({ type: 'info', message: 'Export started — CSV will be downloaded shortly' })}>Export</Btn>
      </PageHeader>

      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-xl border border-slate-200">
        <input type="text" placeholder="Search student or enrollment..." value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none">
          <option value="all">All Status</option><option value="present">Present</option><option value="absent">Absent</option>
        </select>
        <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none">
          <option value="all">All Subjects</option>
          <option value="Database Management System">DBMS</option>
          <option value="Java Programming & OOP">Java</option>
          <option value="Operating Systems">OS</option>
          <option value="Computer Networks & Security">CN</option>
        </select>
      </div>

      <DataTable columns={columns} data={records} emptyMessage="No records match the current filters" pageSize={12} />
    </div>
  );
}
