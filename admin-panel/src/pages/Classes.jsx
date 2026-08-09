import React, { useEffect, useState } from 'react';
import { Plus, Users, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getClasses } from '../services/api';
import { mockCourses } from '../data/mockData';

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ courseId: 'c-01', semester: 7, section: 'A', year: '2026-27', classTutor: '', students: 45 });

  useEffect(() => { getClasses().then(r => { if (r.success) setClasses(r.data); }); }, []);

  const filtered = classes.filter(c =>
    !search || c.batch.toLowerCase().includes(search.toLowerCase()) || c.course.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = (e) => {
    e.preventDefault();
    const course = mockCourses.find(c => c.id === form.courseId);
    const newClass = {
      id: `cls-${Date.now()}`,
      batch: `${course?.dept || 'GEN'}-${form.semester}`,
      course: course?.name || 'Unknown Course',
      courseId: form.courseId,
      semester: Number(form.semester),
      section: `Section ${form.section}`,
      students: Number(form.students),
      year: form.year,
      status: 'active',
      avgAttendance: 0,
      classTutor: form.classTutor,
    };
    setClasses(p => [newClass, ...p]);
    toast({ type: 'success', message: 'Class created successfully' });
    setShowModal(false);
  };

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title={`Classes (${classes.length})`} subtitle="Class batches, sections & rosters">
        <div className="flex items-center gap-2">
          <input type="text" placeholder="Search classes..." value={search} onChange={e => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-48" />
          <Btn icon={Plus} onClick={() => setShowModal(true)}>Create Class</Btn>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((cls, i) => (
          <motion.div key={cls.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 hover:border-slate-300 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{cls.batch}</span>
                <p className="text-sm font-bold text-slate-900 mt-1.5 leading-tight">{cls.course}</p>
                <p className="text-xs text-slate-500 font-medium">Semester {cls.semester} • {cls.section}</p>
              </div>
              <StatusBadge status={cls.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg">
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>{cls.students} Students</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                <span>{cls.avgAttendance || 0}% Avg</span>
              </div>
            </div>

            {cls.classTutor && (
              <p className="text-[11px] text-slate-500 font-medium">Tutor: {cls.classTutor}</p>
            )}

            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${cls.avgAttendance || 0}%` }} />
            </div>
          </motion.div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create New Class"
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn onClick={handleCreate}>Create Class</Btn></>}>
        <form onSubmit={handleCreate} className="space-y-3">
          <FormField label="Course" required>
            <Select required value={form.courseId} onChange={e => setForm(p => ({ ...p, courseId: e.target.value }))}>
              {mockCourses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </Select>
          </FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Semester"><Select value={form.semester} onChange={e => setForm(p => ({ ...p, semester: e.target.value }))}>{[1,2,3,4,5,6,7,8].map(s => <option key={s}>{s}</option>)}</Select></FormField>
            <FormField label="Section"><Select value={form.section} onChange={e => setForm(p => ({ ...p, section: e.target.value }))}><option>A</option><option>B</option><option>C</option></Select></FormField>
            <FormField label="Students"><Input type="number" value={form.students} onChange={e => setForm(p => ({ ...p, students: e.target.value }))} min={1} /></FormField>
          </div>
          <FormField label="Academic Year"><Input value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))} placeholder="2026-27" /></FormField>
          <FormField label="Class Tutor"><Input value={form.classTutor} onChange={e => setForm(p => ({ ...p, classTutor: e.target.value }))} placeholder="Prof. Name" /></FormField>
        </form>
      </Modal>
    </div>
  );
}
