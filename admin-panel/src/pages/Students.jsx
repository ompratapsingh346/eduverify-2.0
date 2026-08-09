import React, { useEffect, useState } from 'react';
import { Plus, Eye, Upload, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import Drawer from '../components/Drawer';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getStudents } from '../services/api';
import { mockCourses } from '../data/mockData';

const blank = { name: '', email: '', enrollment: '', roll: '', courseId: 'c-01', course: 'B.Tech CSE', semester: 7, section: 'A', phone: '' };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({ search: '', dept: 'all', semester: 'all', status: 'all' });
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [form, setForm] = useState(blank);
  const [activeTab, setActiveTab] = useState('overview');

  const load = () => { getStudents(filters).then(r => { if (r.success) setStudents(r.data); }); };
  useEffect(() => { load(); }, [filters]);

  const columns = [
    {
      key: 'name', label: 'Student', sortable: true, render: (v, row) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-black shrink-0">
            {v.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <span className="font-semibold text-slate-900 truncate">{v}</span>
        </div>
      )
    },
    { key: 'enrollment', label: 'Enrollment', width: 120, render: v => <span className="font-mono text-indigo-700">{v}</span> },
    { key: 'course', label: 'Course' },
    { key: 'semester', label: 'Sem', width: 55 },
    { key: 'section', label: 'Sec', width: 55 },
    {
      key: 'attendance', label: 'Attendance', width: 100, render: v => (
        <span className={`font-mono font-bold ${v < 75 ? 'text-rose-700' : 'text-emerald-700'}`}>{v}%</span>
      )
    },
    { key: 'status', label: 'Status', width: 90 },
  ];

  const handleAdd = (e) => {
    e.preventDefault();
    const c = mockCourses.find(x => x.id === form.courseId);
    const newStudent = { id: `std-${Date.now()}`, ...form, course: c?.name || form.course, dept: 'CSE', attendance: 0, faceEnrolled: false, joinDate: 'Aug 2026' };
    setStudents(p => [newStudent, ...p]);
    toast({ type: 'success', message: 'Student created successfully' });
    setShowAdd(false);
  };

  const TABS = ['overview', 'attendance', 'academic', 'activity'];

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title="Student Management" subtitle={`${students.length} students enrolled`}>
        <Btn variant="secondary" icon={Upload} onClick={() => setShowImport(true)}>Import CSV</Btn>
        <Btn icon={Plus} onClick={() => setShowAdd(true)}>Add Student</Btn>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-xl border border-slate-200">
        <input type="text" placeholder="Search students..." value={filters.search} onChange={e => setFilters(p => ({ ...p, search: e.target.value }))}
          className="flex-1 min-w-48 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500" />
        {[['dept', 'all', [{v:'all',l:'All Departments'},{v:'CSE',l:'CSE'},{v:'ME',l:'ME'},{v:'CE',l:'CE'},{v:'EE',l:'EE'}]],
          ['semester', 'all', [{v:'all',l:'All Semesters'},...[5,6,7,8].map(s=>({v:s,l:`Sem ${s}`}))]],
          ['status', 'all', [{v:'all',l:'All Status'},{v:'active',l:'Active'},{v:'suspended',l:'Suspended'}]]
        ].map(([key, def, opts]) => (
          <select key={key} value={filters[key]} onChange={e => setFilters(p => ({ ...p, [key]: e.target.value }))}
            className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-indigo-500">
            {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>
        ))}
      </div>

      <DataTable columns={columns} data={students} emptyMessage="No students match your search"
        onRowClick={row => { setSelected(row); setActiveTab('overview'); }}
        actions={row => (
          <Btn size="sm" variant="ghost" icon={Eye} onClick={() => { setSelected(row); setActiveTab('overview'); }}>View</Btn>
        )}
      />

      {/* Student Profile Drawer */}
      <Drawer isOpen={!!selected} onClose={() => setSelected(null)} title="Student Profile" subtitle={selected?.enrollment}>
        {selected && (
          <div className="p-6 space-y-5">
            {/* Identity */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl font-black shrink-0">
                {selected.name.split(' ').map(x => x[0]).join('').slice(0,2).toUpperCase()}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900 leading-tight">{selected.name}</p>
                <span className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{selected.enrollment}</span>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{selected.course}</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-lg">
              {TABS.map(t => (
                <button key={t} type="button" onClick={() => setActiveTab(t)}
                  className={`flex-1 py-1.5 rounded-md text-[11px] font-semibold capitalize cursor-pointer transition-all ${activeTab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                  {t}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-3">
                {[['Roll No', `Roll ${selected.roll}`], ['Email', selected.email], ['Phone', selected.phone], ['Department', selected.dept], ['Section', selected.section], ['Joined', selected.joinDate]].map(([l, v]) => (
                  <div key={l} className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">{l}</span>
                    <span className="font-semibold text-slate-900">{v}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Face Enrollment</span>
                  <span className={`flex items-center gap-1 font-semibold ${selected.faceEnrolled ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {selected.faceEnrolled ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    {selected.faceEnrolled ? 'Completed' : 'Pending'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs py-2">
                  <span className="text-slate-500 font-medium">Account Status</span>
                  <StatusBadge status={selected.status} />
                </div>
              </div>
            )}

            {activeTab === 'attendance' && (
              <div className="space-y-4">
                <div className="text-center py-6">
                  <p className={`text-5xl font-black font-mono ${selected.attendance < 75 ? 'text-rose-700' : 'text-emerald-700'}`}>{selected.attendance}%</p>
                  <p className="text-xs text-slate-500 font-medium mt-2">Overall Attendance Rate</p>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div className={`h-3 rounded-full ${selected.attendance < 75 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${selected.attendance}%` }} />
                </div>
                <p className="text-xs text-slate-500 text-center">Minimum required: 75%</p>
              </div>
            )}

            {activeTab === 'academic' && (
              <div className="space-y-2">
                {[['Course', selected.course], ['Semester', `Semester ${selected.semester}`], ['Section', `Section ${selected.section}`], ['Department', selected.dept]].map(([l, v]) => (
                  <div key={l} className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">{l}</span>
                    <span className="font-semibold text-slate-900">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="text-center py-10 text-xs text-slate-400">
                <p className="font-medium">Recent login and scan activity will appear here after backend integration.</p>
              </div>
            )}

            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <Btn variant="secondary" size="sm" onClick={() => setSelected(null)}>Close</Btn>
              <Btn variant="danger" size="sm" onClick={() => {
                setStudents(p => p.map(s => s.id === selected.id ? { ...s, status: s.status === 'active' ? 'suspended' : 'active' } : s));
                setSelected(s => s ? { ...s, status: s.status === 'active' ? 'suspended' : 'active' } : null);
                toast({ type: 'info', message: 'Student status updated' });
              }}>
                {selected.status === 'active' ? 'Suspend Account' : 'Reactivate'}
              </Btn>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add Student Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Student"
        footer={<><Btn variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Btn><Btn onClick={handleAdd}>Create Student</Btn></>}>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Full Name" required><Input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Full legal name" /></FormField>
            <FormField label="Email" required><Input type="email" required value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="student@university.edu" /></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Enrollment No" required><Input required value={form.enrollment} onChange={e => setForm(p => ({ ...p, enrollment: e.target.value }))} placeholder="220101XXX" /></FormField>
            <FormField label="Roll No" required><Input required value={form.roll} onChange={e => setForm(p => ({ ...p, roll: e.target.value }))} placeholder="07" /></FormField>
          </div>
          <FormField label="Course"><Select value={form.courseId} onChange={e => { const c = mockCourses.find(x => x.id === e.target.value); setForm(p => ({ ...p, courseId: e.target.value, course: c?.name || '' })); }}>{mockCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Semester"><Select value={form.semester} onChange={e => setForm(p => ({ ...p, semester: Number(e.target.value) }))}>{[1,2,3,4,5,6,7,8].map(s => <option key={s}>{s}</option>)}</Select></FormField>
            <FormField label="Section"><Select value={form.section} onChange={e => setForm(p => ({ ...p, section: e.target.value }))}><option>A</option><option>B</option><option>C</option></Select></FormField>
            <FormField label="Phone"><Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765..." /></FormField>
          </div>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal isOpen={showImport} onClose={() => setShowImport(false)} title="Bulk Import Students"
        footer={<><Btn variant="secondary" onClick={() => setShowImport(false)}>Cancel</Btn><Btn onClick={() => { toast({ type: 'info', message: 'Import will be available after backend integration' }); setShowImport(false); }}>Import Students</Btn></>}>
        <div className="space-y-4">
          <div className="border-2 border-dashed border-slate-300 rounded-xl py-12 text-center space-y-2 hover:border-indigo-400 transition-colors cursor-pointer">
            <Upload className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">Drop CSV file here</p>
            <p className="text-xs text-slate-400">or</p>
            <button type="button" className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-lg border border-indigo-200 cursor-pointer hover:bg-indigo-100">Choose File</button>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <p className="text-xs font-bold text-slate-700 mb-2">Required CSV Columns:</p>
            <div className="grid grid-cols-2 gap-1">
              {['Name', 'Email', 'Enrollment Number', 'Roll Number', 'Course', 'Semester', 'Section'].map(c => (
                <div key={c} className="text-[11px] text-slate-600 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />{c}
                </div>
              ))}
            </div>
          </div>
          <button type="button" className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer hover:text-indigo-700">
            Download Template CSV
          </button>
        </div>
      </Modal>
    </div>
  );
}
