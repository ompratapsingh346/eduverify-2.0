import React, { useEffect, useState } from 'react';
import { Plus, Edit2 } from 'lucide-react';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';
import { toast } from '../components/Toast';
import { getSubjects } from '../services/api';
import { mockCourses } from '../data/mockData';

const typeBadge = (type) => {
  const cls = type === 'Theory' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-amber-50 text-amber-700 border-amber-200';
  return <span className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${cls}`}>{type}</span>;
};

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState('');
  const [semFilter, setSemFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', courseId: 'c-01', course: 'B.Tech CSE', semester: 7, credits: 4, type: 'Theory', status: 'active' });

  useEffect(() => {
    getSubjects({ search, semester: semFilter }).then(r => {
      if (r.success) {
        let data = r.data;
        if (typeFilter !== 'all') data = data.filter(s => s.type === typeFilter);
        setSubjects(data);
      }
    });
  }, [search, semFilter, typeFilter]);

  const openAdd = () => { setEditing(null); setForm({ name: '', code: '', courseId: 'c-01', course: 'B.Tech CSE', semester: 7, credits: 4, type: 'Theory', status: 'active' }); setShowModal(true); };
  const openEdit = (s) => { setEditing(s); setForm({ name: s.name, code: s.code, courseId: s.courseId || 'c-01', course: s.course, semester: s.semester, credits: s.credits, type: s.type, status: s.status }); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) {
      setSubjects(p => p.map(s => s.id === editing.id ? { ...s, ...form } : s));
      toast({ type: 'success', message: 'Subject updated' });
    } else {
      setSubjects(p => [{ id: `sub-${Date.now()}`, ...form }, ...p]);
      toast({ type: 'success', message: 'Subject created' });
    }
    setShowModal(false);
  };

  const columns = [
    { key: 'code', label: 'Code', width: 90, render: v => <span className="font-mono font-bold text-indigo-700">{v}</span> },
    { key: 'name', label: 'Subject Name', sortable: true, render: v => <span className="font-semibold text-slate-900">{v}</span> },
    { key: 'course', label: 'Course' },
    { key: 'semester', label: 'Sem', width: 60, render: v => <span className="font-mono font-bold text-slate-700">{v}</span> },
    { key: 'credits', label: 'Credits', width: 70 },
    { key: 'type', label: 'Type', width: 100, render: v => typeBadge(v) },
    { key: 'status', label: 'Status', width: 90 },
  ];

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title={`Subjects (${subjects.length})`} subtitle="Subject catalog & course mapping">
        <Btn icon={Plus} onClick={openAdd}>Add Subject</Btn>
      </PageHeader>

      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-xl border border-slate-200">
        <input type="text" placeholder="Search subjects..." value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-40 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500" />
        <select value={semFilter} onChange={e => setSemFilter(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none">
          <option value="all">All Semesters</option>{[5,6,7,8].map(s=><option key={s} value={s}>Sem {s}</option>)}
        </select>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none">
          <option value="all">All Types</option><option value="Theory">Theory</option><option value="Practical">Practical</option>
        </select>
      </div>

      <DataTable columns={columns} data={subjects} emptyMessage="No subjects found"
        actions={row => <Btn size="sm" variant="ghost" icon={Edit2} onClick={() => openEdit(row)}>Edit</Btn>} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Subject' : 'Add Subject'}
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn onClick={handleSubmit}>{editing ? 'Update' : 'Create'}</Btn></>}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <FormField label="Subject Name" required><Input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Database Management System" /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Code" required><Input required value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="CS701" /></FormField>
            <FormField label="Course"><Select value={form.courseId} onChange={e => { const c = mockCourses.find(x => x.id === e.target.value); setForm(p => ({ ...p, courseId: e.target.value, course: c?.name || '' })); }}>{mockCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Semester"><Select value={form.semester} onChange={e => setForm(p => ({ ...p, semester: Number(e.target.value) }))}>{[1,2,3,4,5,6,7,8].map(s=><option key={s}>{s}</option>)}</Select></FormField>
            <FormField label="Credits"><Select value={form.credits} onChange={e => setForm(p => ({ ...p, credits: Number(e.target.value) }))}>{[1,2,3,4,5,6].map(c=><option key={c}>{c}</option>)}</Select></FormField>
            <FormField label="Type"><Select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}><option>Theory</option><option>Practical</option></Select></FormField>
          </div>
          <FormField label="Status"><Select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FormField>
        </form>
      </Modal>
    </div>
  );
}
