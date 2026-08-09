import React, { useEffect, useState } from 'react';
import { Plus, Eye } from 'lucide-react';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import Drawer from '../components/Drawer';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getFaculty } from '../services/api';

const blank = { name: '', empId: '', email: '', dept: 'CSE', designation: 'Assistant Professor', phone: '', office: '' };

export default function Faculty() {
  const [faculty, setFaculty] = useState([]);
  const [filters, setFilters] = useState({ search: '', dept: 'all', status: 'all' });
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(blank);

  useEffect(() => { getFaculty(filters).then(r => { if (r.success) setFaculty(r.data); }); }, [filters]);

  const columns = [
    {
      key: 'name', label: 'Faculty', sortable: true, render: (v, row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-black shrink-0 overflow-hidden">
            {row.avatar ? <img src={row.avatar} alt={v} className="w-full h-full object-cover" /> : v.split(' ').map(x=>x[0]).join('').slice(0,2)}
          </div>
          <div>
            <p className="font-semibold text-slate-900 text-xs">{v}</p>
            <p className="text-[10px] font-mono text-indigo-600">{row.empId}</p>
          </div>
        </div>
      )
    },
    { key: 'dept', label: 'Department', width: 100 },
    { key: 'designation', label: 'Designation', sortable: true },
    { key: 'classes', label: 'Classes', width: 100, render: v => <span className="text-slate-600">{Array.isArray(v) ? `${v.length} Classes` : '—'}</span> },
    { key: 'status', label: 'Status', width: 90 },
  ];

  const handleAdd = (e) => {
    e.preventDefault();
    const newFac = { id: `fac-${Date.now()}`, ...form, classes: [], subjects: [], joinDate: 'Aug 2026', avatar: null };
    setFaculty(p => [newFac, ...p]);
    toast({ type: 'success', message: 'Faculty added successfully' });
    setShowAdd(false);
    setForm(blank);
  };

  const TABS = ['overview', 'assignments', 'attendance', 'activity'];

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title="Faculty Management" subtitle={`${faculty.length} faculty members`}>
        <Btn icon={Plus} onClick={() => setShowAdd(true)}>Add Faculty</Btn>
      </PageHeader>

      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-xl border border-slate-200">
        <input type="text" placeholder="Search faculty..." value={filters.search} onChange={e => setFilters(p=>({...p, search: e.target.value}))}
          className="flex-1 min-w-48 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500" />
        <select value={filters.dept} onChange={e => setFilters(p=>({...p, dept: e.target.value}))} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none">
          <option value="all">All Departments</option><option value="CSE">CSE</option><option value="ME">ME</option><option value="CE">CE</option>
        </select>
        <select value={filters.status} onChange={e => setFilters(p=>({...p, status: e.target.value}))} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none">
          <option value="all">All Status</option><option value="active">Active</option><option value="on_leave">On Leave</option>
        </select>
      </div>

      <DataTable columns={columns} data={faculty} emptyMessage="No faculty found"
        onRowClick={row => { setSelected(row); setActiveTab('overview'); }}
        actions={row => <Btn size="sm" variant="ghost" icon={Eye} onClick={() => { setSelected(row); setActiveTab('overview'); }}>View</Btn>}
      />

      {/* Faculty Drawer */}
      <Drawer isOpen={!!selected} onClose={() => setSelected(null)} title="Faculty Profile" subtitle={selected?.empId}>
        {selected && (
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl font-black shrink-0 overflow-hidden">
                {selected.avatar ? <img src={selected.avatar} alt={selected.name} className="w-full h-full object-cover" /> : selected.name.split(' ').map(x=>x[0]).join('').slice(0,2)}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900 leading-tight">{selected.name}</p>
                <p className="text-xs text-slate-500">{selected.designation}</p>
                <span className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 mt-1 inline-block">{selected.empId}</span>
              </div>
            </div>

            <div className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-lg">
              {TABS.map(t => (
                <button key={t} type="button" onClick={() => setActiveTab(t)}
                  className={`flex-1 py-1.5 rounded-md text-[11px] font-semibold capitalize cursor-pointer transition-all ${activeTab===t?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-700'}`}>
                  {t}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-0">
                {[['Department', selected.dept], ['Email', selected.email], ['Phone', selected.phone||'N/A'], ['Joined', selected.joinDate]].map(([l,v]) => (
                  <div key={l} className="flex items-center justify-between text-xs py-2.5 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">{l}</span>
                    <span className="font-semibold text-slate-900">{v}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between text-xs py-2.5">
                  <span className="text-slate-500 font-medium">Status</span>
                  <StatusBadge status={selected.status} />
                </div>
              </div>
            )}

            {activeTab === 'assignments' && (
              <div className="space-y-2">
                {(selected.classes||[]).map((cls, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <span className="font-bold text-slate-900">{cls}</span>
                    <span className="text-slate-500 font-mono">{(selected.subjects||[])[i]||'—'}</span>
                  </div>
                ))}
                {(!selected.classes||!selected.classes.length) && <p className="text-xs text-slate-400 py-4 text-center">No class assignments</p>}
              </div>
            )}

            {activeTab === 'attendance' && (
              <div className="text-center py-6 space-y-2">
                <p className="text-3xl font-black text-indigo-700">12</p>
                <p className="text-xs text-slate-500">Sessions conducted this month</p>
                <div className="w-full bg-slate-100 rounded-full h-2 mt-3">
                  <div className="h-2 rounded-full bg-indigo-600" style={{width:'88%'}} />
                </div>
                <p className="text-xs text-slate-500">Average student attendance: 88.4%</p>
              </div>
            )}

            {activeTab === 'activity' && (
              <p className="text-xs text-slate-400 py-6 text-center">Recent session logs will display here after backend integration.</p>
            )}
          </div>
        )}
      </Drawer>

      {/* Add Faculty Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Faculty Member"
        footer={<><Btn variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Btn><Btn onClick={handleAdd}>Create Faculty</Btn></>}>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Full Name" required><Input required value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Prof. Name" /></FormField>
            <FormField label="Employee ID" required hint="e.g. FAC-1024"><Input required value={form.empId} onChange={e=>setForm(p=>({...p,empId:e.target.value}))} placeholder="FAC-XXXX" /></FormField>
          </div>
          <FormField label="Email" required><Input type="email" required value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} placeholder="name@eduverify.com" /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Department"><Select value={form.dept} onChange={e=>setForm(p=>({...p,dept:e.target.value}))}><option value="CSE">CSE</option><option value="ME">ME</option><option value="CE">CE</option><option value="EE">EE</option></Select></FormField>
            <FormField label="Designation"><Select value={form.designation} onChange={e=>setForm(p=>({...p,designation:e.target.value}))}><option>Assistant Professor</option><option>Associate Professor</option><option>Professor</option><option>Senior Lecturer</option></Select></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Phone"><Input value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} placeholder="+91 98765..." /></FormField>
            <FormField label="Office Room"><Input value={form.office} onChange={e=>setForm(p=>({...p,office:e.target.value}))} placeholder="Room 304" /></FormField>
          </div>
        </form>
      </Modal>
    </div>
  );
}
