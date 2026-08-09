import React, { useEffect, useState } from 'react';
import { Plus, Edit2 } from 'lucide-react';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getCourses } from '../services/api';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', dept: 'CSE', duration: '4 Years', semesters: 8, students: 0, status: 'active' });

  useEffect(() => { getCourses({ dept: deptFilter, status: statusFilter, search }).then(r => { if (r.success) setCourses(r.data); }); }, [deptFilter, statusFilter, search]);

  const openAdd = () => { setEditing(null); setForm({ name: '', code: '', dept: 'CSE', duration: '4 Years', semesters: 8, students: 0, status: 'active' }); setShowModal(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, code: c.code, dept: c.dept, duration: c.duration, semesters: c.semesters, students: c.students, status: c.status }); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) {
      setCourses(p => p.map(c => c.id === editing.id ? { ...c, ...form } : c));
      toast({ type: 'success', message: 'Course updated' });
    } else {
      setCourses(p => [{ id: `c-${Date.now()}`, ...form }, ...p]);
      toast({ type: 'success', message: 'Course created successfully' });
    }
    setShowModal(false);
  };

  const columns = [
    { key: 'code', label: 'Code', width: 120, render: v => <span className="font-mono font-bold text-indigo-700">{v}</span> },
    { key: 'name', label: 'Course Name', sortable: true, render: v => <span className="font-semibold text-slate-900">{v}</span> },
    { key: 'dept', label: 'Dept', width: 70 },
    { key: 'duration', label: 'Duration', width: 90 },
    { key: 'semesters', label: 'Semesters', width: 100 },
    { key: 'students', label: 'Students', width: 90, render: v => <span className="font-mono font-bold text-slate-900">{v?.toLocaleString()}</span> },
    { key: 'status', label: 'Status', width: 90 },
  ];

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title={`Courses (${courses.length})`} subtitle="Course catalog & duration management">
        <Btn icon={Plus} onClick={openAdd}>Add Course</Btn>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-xl border border-slate-200">
        <input type="text" placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500" />
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-indigo-500">
          <option value="all">All Departments</option>
          <option value="CSE">CSE</option><option value="ME">ME</option><option value="CE">CE</option>
          <option value="EE">EE</option><option value="MBA">MBA</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-indigo-500">
          <option value="all">All Status</option><option value="active">Active</option><option value="inactive">Inactive</option>
        </select>
      </div>

      <DataTable columns={columns} data={courses} emptyMessage="No courses found"
        actions={row => <Btn size="sm" variant="ghost" icon={Edit2} onClick={() => openEdit(row)}>Edit</Btn>}
      />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Course' : 'Add Course'}
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn onClick={handleSubmit}>{editing ? 'Update' : 'Create'}</Btn></>}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <FormField label="Course Name" required><Input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. B.Tech Computer Science" /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Course Code" required><Input required value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} placeholder="BTECH-CSE" /></FormField>
            <FormField label="Department"><Select value={form.dept} onChange={e => setForm(p => ({ ...p, dept: e.target.value }))}><option value="CSE">CSE</option><option value="ME">ME</option><option value="CE">CE</option><option value="EE">EE</option><option value="MBA">MBA</option></Select></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Duration"><Select value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))}><option>4 Years</option><option>2 Years</option><option>1 Year</option></Select></FormField>
            <FormField label="Semesters"><Select value={form.semesters} onChange={e => setForm(p => ({ ...p, semesters: Number(e.target.value) }))}><option value={8}>8</option><option value={4}>4</option><option value={2}>2</option></Select></FormField>
          </div>
          <FormField label="Status"><Select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FormField>
        </form>
      </Modal>
    </div>
  );
}
