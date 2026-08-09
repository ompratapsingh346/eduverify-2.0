import React, { useEffect, useState } from 'react';
import { Plus, MapPin, User } from 'lucide-react';
import { PageHeader, Btn, FormField, Select, EmptyState, TabBar } from '../components/ui';
import Modal from '../components/Modal';
import { toast } from '../components/Toast';
import { getTimetable } from '../services/api';
import { mockClasses, mockSubjects, mockFaculty, mockRooms } from '../data/mockData';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const blank = { subjectId: 'sub-01', facultyId: 'fac-01', roomId: 'room-01', day: 'Monday', startTime: '09:00', endTime: '10:00' };

export default function Timetable() {
  const [selectedClassId, setSelectedClassId] = useState('cls-01');
  const [activeDay, setActiveDay] = useState('Monday');
  const [timetable, setTimetable] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(blank);

  useEffect(() => { getTimetable(selectedClassId).then(r => { if (r.success) setTimetable(r.data); }); }, [selectedClassId]);

  const handleAddSlot = (e) => {
    e.preventDefault();
    const sub = mockSubjects.find(s => s.id === form.subjectId);
    const fac = mockFaculty.find(f => f.id === form.facultyId);
    const room = mockRooms.find(r => r.id === form.roomId);
    const slot = { id: `t-${Date.now()}`, time: `${form.startTime} - ${form.endTime}`, subject: sub?.name || '', code: sub?.code || '', faculty: fac?.name || '', room: room?.name || '' };
    setTimetable(prev => ({
      ...prev,
      [form.day]: [...(prev[form.day] || []), slot],
    }));
    toast({ type: 'success', message: 'Slot added successfully' });
    setShowModal(false);
  };

  const daySlots = timetable[activeDay] || [];
  const selectedClass = mockClasses.find(c => c.id === selectedClassId);

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title="Timetable" subtitle="Weekly schedule management">
        <Btn icon={Plus} onClick={() => { setForm({ ...blank, day: activeDay }); setShowModal(true); }}>Add Slot</Btn>
      </PageHeader>

      {/* Class Selector */}
      <div className="flex items-center gap-3 flex-wrap">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Class / Batch</label>
          <select value={selectedClassId} onChange={e => { setSelectedClassId(e.target.value); setTimetable({}); }}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 font-semibold focus:outline-none focus:border-indigo-500">
            {mockClasses.map(c => <option key={c.id} value={c.id}>{c.batch} — {c.section} ({c.course.split(' ').slice(0,2).join(' ')})</option>)}
          </select>
        </div>
        <div className="pt-5 text-xs text-slate-500">
          Viewing: <span className="font-bold text-slate-900">{selectedClass?.batch} / Section {selectedClass?.section}</span>
        </div>
      </div>

      {/* Day Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-100 bg-slate-50/50">
          {DAYS.map(day => (
            <button key={day} type="button" onClick={() => setActiveDay(day)}
              className={`flex-1 py-3 text-xs font-bold transition-all cursor-pointer ${activeDay === day ? 'bg-white text-indigo-700 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}>
              {day.slice(0,3)}
            </button>
          ))}
        </div>

        <div className="p-5">
          {daySlots.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-slate-400">No classes scheduled for {activeDay}</p>
              <button type="button" onClick={() => { setForm({ ...blank, day: activeDay }); setShowModal(true); }}
                className="mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer">
                + Add a slot for {activeDay}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {daySlots.map((slot, i) => (
                <div key={slot.id || i} className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50/30 hover:bg-slate-50 transition-colors border-l-4 border-l-indigo-500">
                  <div className="shrink-0 text-center min-w-24">
                    <p className="text-xs font-mono font-bold text-indigo-700">{slot.time}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">{slot.subject}</p>
                      <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 shrink-0">{slot.code}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{slot.faculty}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{slot.room}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Timetable Slot"
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn onClick={handleAddSlot}>Add Slot</Btn></>}>
        <form onSubmit={handleAddSlot} className="space-y-3">
          <FormField label="Day"><Select value={form.day} onChange={e=>setForm(p=>({...p,day:e.target.value}))}>{DAYS.map(d=><option key={d}>{d}</option>)}</Select></FormField>
          <FormField label="Subject"><Select value={form.subjectId} onChange={e=>setForm(p=>({...p,subjectId:e.target.value}))}>{mockSubjects.map(s=><option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}</Select></FormField>
          <FormField label="Faculty"><Select value={form.facultyId} onChange={e=>setForm(p=>({...p,facultyId:e.target.value}))}>{mockFaculty.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</Select></FormField>
          <FormField label="Room"><Select value={form.roomId} onChange={e=>setForm(p=>({...p,roomId:e.target.value}))}>{mockRooms.map(r=><option key={r.id} value={r.id}>{r.name} — {r.building}</option>)}</Select></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Start Time"><input type="time" value={form.startTime} onChange={e=>setForm(p=>({...p,startTime:e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-indigo-500" /></FormField>
            <FormField label="End Time"><input type="time" value={form.endTime} onChange={e=>setForm(p=>({...p,endTime:e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-indigo-500" /></FormField>
          </div>
        </form>
      </Modal>
    </div>
  );
}
