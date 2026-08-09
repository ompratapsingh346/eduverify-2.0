import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getAssignments } from '../services/api';
import { mockFaculty, mockClasses, mockSubjects } from '../data/mockData';

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ facultyId: 'fac-01', classId: 'cls-01', subjectId: 'sub-01', year: '2026-27' });

  useEffect(() => { getAssignments().then(r => { if (r.success) setAssignments(r.data); }); }, []);

  const columns = [
    {
      key: 'faculty', label: 'Faculty', sortable: true, render: (v, row) => (
        <div>
          <p className="font-semibold text-slate-900">{v}</p>
          <p className="text-[10px] font-mono text-indigo-600">{row.facultyId}</p>
        </div>
      )
    },
    { key: 'classBatch', label: 'Class', width: 120, render: (v, row) => <span className="font-mono font-bold text-slate-800">{v} / {row.section}</span> },
    {
      key: 'subject', label: 'Subject', render: (v, row) => (
        <div>
          <p className="font-semibold text-slate-900">{v}</p>
          <p className="text-[10px] font-mono text-indigo-600">{row.code}</p>
        </div>
      )
    },
    { key: 'year', label: 'Year', width: 100 },
    { key: 'status', label: 'Status', width: 90 },
  ];

  const handleAssign = (e) => {
    e.preventDefault();
    const fac = mockFaculty.find(f => f.id === form.facultyId);
    const cls = mockClasses.find(c => c.id === form.classId);
    const sub = mockSubjects.find(s => s.id === form.subjectId);
    if (!fac || !cls || !sub) return;
    const newA = { id: `asgn-${Date.now()}`, faculty: fac.name, facultyId: fac.empId, classId: cls.id, classBatch: cls.batch, section: cls.section, subject: sub.name, subjectId: sub.id, code: sub.code, year: form.year, status: 'active' };
    setAssignments(p => [newA, ...p]);
    toast({ type: 'success', message: 'Faculty assigned successfully' });
    setShowModal(false);
  };

  const handleDelete = () => {
    setAssignments(p => p.filter(a => a.id !== deleteTarget.id));
    toast({ type: 'info', message: `${deleteTarget.faculty} unassigned from ${deleteTarget.subject}` });
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title={`Faculty Assignments (${assignments.length})`} subtitle="Assign faculty to subjects & classes">
        <Btn icon={Plus} onClick={() => setShowModal(true)}>Assign Faculty</Btn>
      </PageHeader>

      <DataTable columns={columns} data={assignments} searchable searchPlaceholder="Search assignments..."
        emptyMessage="No assignments yet"
        actions={row => <Btn size="sm" variant="ghost" icon={Trash2} onClick={() => setDeleteTarget(row)}>Remove</Btn>}
      />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Faculty Assignment"
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn onClick={handleAssign}>Assign</Btn></>}>
        <form onSubmit={handleAssign} className="space-y-4">
          <FormField label="Faculty" required>
            <Select required value={form.facultyId} onChange={e=>setForm(p=>({...p,facultyId:e.target.value}))}>
              {mockFaculty.map(f => <option key={f.id} value={f.id}>{f.name} — {f.empId}</option>)}
            </Select>
          </FormField>
          <FormField label="Class" required>
            <Select required value={form.classId} onChange={e=>setForm(p=>({...p,classId:e.target.value}))}>
              {mockClasses.map(c => <option key={c.id} value={c.id}>{c.batch} — Section {c.section}</option>)}
            </Select>
          </FormField>
          <FormField label="Subject" required>
            <Select required value={form.subjectId} onChange={e=>setForm(p=>({...p,subjectId:e.target.value}))}>
              {mockSubjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
            </Select>
          </FormField>
          <FormField label="Academic Year">
            <Input value={form.year} onChange={e=>setForm(p=>({...p,year:e.target.value}))} placeholder="2026-27" />
          </FormField>
        </form>
      </Modal>

      <ConfirmationDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Remove Assignment?"
        description={`${deleteTarget?.faculty} will be unassigned from ${deleteTarget?.subject}.`}
        confirmLabel="Remove" confirmColor="rose" />
    </div>
  );
}
