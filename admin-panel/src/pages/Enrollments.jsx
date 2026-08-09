import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getEnrollments } from '../services/api';
import { mockClasses, mockStudents } from '../data/mockData';

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [allEnrollments, setAllEnrollments] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('cls-01');
  const [showModal, setShowModal] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [form, setForm] = useState({ studentId: '', section: 'A', enrolledDate: new Date().toISOString().split('T')[0] });

  useEffect(() => {
    getEnrollments().then(r => { if (r.success) { setAllEnrollments(r.data); setEnrollments(r.data.filter(e => e.classId === selectedClassId)); } });
  }, []);

  useEffect(() => {
    setEnrollments(allEnrollments.filter(e => e.classId === selectedClassId));
  }, [selectedClassId, allEnrollments]);

  const selectedClass = mockClasses.find(c => c.id === selectedClassId);

  const columns = [
    { key: 'student', label: 'Student Name', sortable: true, render: v => <span className="font-semibold text-slate-900">{v}</span> },
    { key: 'enrollment', label: 'Enrollment', width: 130, render: v => <span className="font-mono text-indigo-700">{v}</span> },
    { key: 'section', label: 'Section', width: 80 },
    { key: 'status', label: 'Status', width: 90 },
    { key: 'enrolledDate', label: 'Enrolled Date', width: 130 },
  ];

  const handleEnroll = (e) => {
    e.preventDefault();
    const student = mockStudents.find(s => s.id === form.studentId);
    if (!student) { toast({ type: 'error', message: 'Please select a student' }); return; }
    const existing = allEnrollments.find(e => e.classId === selectedClassId && e.enrollment === student.enrollment);
    if (existing) { toast({ type: 'error', message: 'Student already enrolled in this class' }); return; }
    const newEnr = { id: `enr-${Date.now()}`, student: student.name, enrollment: student.enrollment, classId: selectedClassId, classBatch: selectedClass?.batch || '', section: form.section, status: 'active', enrolledDate: form.enrolledDate };
    setAllEnrollments(p => [...p, newEnr]);
    toast({ type: 'success', message: 'Student enrolled successfully' });
    setShowModal(false);
  };

  const handleRemove = () => {
    setAllEnrollments(p => p.filter(e => e.id !== removeTarget.id));
    toast({ type: 'info', message: 'Student removed from class' });
    setRemoveTarget(null);
  };

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title="Enrollments" subtitle="Assign students to class batches">
        <Btn icon={Plus} onClick={() => setShowModal(true)}>Enroll Student</Btn>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Select Class</label>
          <select value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold focus:outline-none focus:border-indigo-500">
            {mockClasses.map(c => <option key={c.id} value={c.id}>{c.batch} — {c.section} ({c.course})</option>)}
          </select>
        </div>
        <div className="h-10 border-l border-slate-200" />
        <div className="text-xs text-slate-600 font-medium">
          <span className="font-black text-slate-900 font-mono text-sm">{enrollments.length}</span> students enrolled in <span className="font-bold text-indigo-700">{selectedClass?.batch}</span>
        </div>
      </div>

      <DataTable columns={columns} data={enrollments} emptyMessage="No students enrolled in this class"
        actions={row => <Btn size="sm" variant="ghost" icon={Trash2} onClick={() => setRemoveTarget(row)}>Remove</Btn>}
      />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Enroll Student"
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn onClick={handleEnroll}>Enroll</Btn></>}>
        <form onSubmit={handleEnroll} className="space-y-3">
          <FormField label="Student" required>
            <Select required value={form.studentId} onChange={e => setForm(p=>({...p,studentId:e.target.value}))}>
              <option value="">Select student...</option>
              {mockStudents.map(s => <option key={s.id} value={s.id}>{s.name} — {s.enrollment}</option>)}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Section"><Select value={form.section} onChange={e=>setForm(p=>({...p,section:e.target.value}))}><option>A</option><option>B</option><option>C</option></Select></FormField>
            <FormField label="Enrollment Date"><Input type="date" value={form.enrolledDate} onChange={e=>setForm(p=>({...p,enrolledDate:e.target.value}))} /></FormField>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog isOpen={!!removeTarget} onClose={() => setRemoveTarget(null)} onConfirm={handleRemove}
        title="Remove Student from Class?"
        description={`This will unenroll ${removeTarget?.student} from ${selectedClass?.batch}. Their attendance records will be retained.`}
        confirmLabel="Remove" confirmColor="rose" />
    </div>
  );
}
