import React, { useEffect, useState } from 'react';
import { Plus, Eye, Edit2, Power } from 'lucide-react';
import { PageHeader, Btn, FormField, Input, Select, Textarea, EmptyState } from '../components/ui';
import Modal from '../components/Modal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getDepartments } from '../services/api';

export default function Departments() {
  const [depts, setDepts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', description: '', hod: '', status: 'active' });

  useEffect(() => { getDepartments().then(r => { if (r.success) setDepts(r.data); }); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: '', code: '', description: '', hod: '', status: 'active' }); setShowModal(true); };
  const openEdit = (d) => { setEditing(d); setForm({ name: d.name, code: d.code, description: d.description || '', hod: d.hod, status: d.status }); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) {
      setDepts(prev => prev.map(d => d.id === editing.id ? { ...d, ...form } : d));
      toast({ type: 'success', message: 'Department updated successfully' });
    } else {
      const newDept = { id: `dept-${Date.now()}`, ...form, courses: 0, students: 0, faculty: 0, established: '2026' };
      setDepts(prev => [newDept, ...prev]);
      toast({ type: 'success', message: 'Department created successfully' });
    }
    setShowModal(false);
  };

  const handleDeactivate = () => {
    setDepts(prev => prev.map(d => d.id === deactivateTarget.id ? { ...d, status: d.status === 'active' ? 'inactive' : 'active' } : d));
    toast({ type: 'info', message: `Department ${deactivateTarget.status === 'active' ? 'deactivated' : 'activated'}` });
    setDeactivateTarget(null);
  };

  const columns = [
    { key: 'code', label: 'Code', sortable: true, width: 80, render: v => <span className="font-mono font-bold text-indigo-700">{v}</span> },
    { key: 'name', label: 'Department Name', sortable: true, render: (v) => <span className="font-semibold text-slate-900">{v}</span> },
    { key: 'hod', label: 'Head of Dept', sortable: true },
    { key: 'courses', label: 'Courses', width: 80 },
    { key: 'students', label: 'Students', width: 90 },
    { key: 'status', label: 'Status', width: 90 },
  ];

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title={`Departments (${depts.length})`} subtitle="Manage academic departments">
        <Btn icon={Plus} onClick={openAdd}>Add Department</Btn>
      </PageHeader>

      <DataTable
        columns={columns}
        data={depts}
        searchable
        searchPlaceholder="Search departments..."
        emptyMessage="No departments found"
        actions={(row) => (
          <div className="flex items-center gap-1 justify-end">
            <Btn size="sm" variant="ghost" icon={Edit2} onClick={() => openEdit(row)}>Edit</Btn>
            <Btn size="sm" variant="ghost" icon={Power} onClick={() => setDeactivateTarget(row)}>
              {row.status === 'active' ? 'Deactivate' : 'Activate'}
            </Btn>
          </div>
        )}
      />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Department' : 'Add Department'}
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn type="submit" onClick={handleSubmit}>{editing ? 'Update' : 'Create'}</Btn></>}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Department Name" required>
              <Input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Computer Science" />
            </FormField>
            <FormField label="Code" required hint="Short uppercase code">
              <Input required value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="CSE" />
            </FormField>
          </div>
          <FormField label="Head of Department">
            <Input value={form.hod} onChange={e => setForm(p => ({ ...p, hod: e.target.value }))} placeholder="Dr. Name" />
          </FormField>
          <FormField label="Description">
            <Textarea rows={2} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Department overview..." />
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
              <option value="active">Active</option><option value="inactive">Inactive</option>
            </Select>
          </FormField>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={!!deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivate}
        title={`${deactivateTarget?.status === 'active' ? 'Deactivate' : 'Activate'} Department?`}
        description="Students and courses in this department will be affected."
        confirmLabel={deactivateTarget?.status === 'active' ? 'Deactivate' : 'Activate'}
        confirmColor={deactivateTarget?.status === 'active' ? 'rose' : 'indigo'}
      />
    </div>
  );
}
