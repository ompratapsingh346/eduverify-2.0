import React, { useEffect, useState } from 'react';
import { Plus, Edit2, MapPin, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageHeader, Btn, FormField, Input, Select } from '../components/ui';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../components/Toast';
import { getRooms } from '../services/api';

const typeBadge = (type) => {
  const map = { 'Lecture Hall': 'bg-indigo-50 text-indigo-700 border-indigo-200', 'Lab': 'bg-blue-50 text-blue-700 border-blue-200', 'Seminar Hall': 'bg-purple-50 text-purple-700 border-purple-200' };
  return <span className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${map[type] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>{type}</span>;
};

const blankForm = { name: '', building: '', type: 'Lecture Hall', capacity: 60, latitude: '', longitude: '', radius: 100, status: 'active' };

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm);

  useEffect(() => { getRooms().then(r => { if (r.success) setRooms(r.data); }); }, []);

  const openAdd = () => { setEditing(null); setForm(blankForm); setShowModal(true); };
  const openEdit = (r) => { setEditing(r); setForm({ name: r.name, building: r.building, type: r.type, capacity: r.capacity, latitude: r.latitude, longitude: r.longitude, radius: r.radius, status: r.status }); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) {
      setRooms(p => p.map(r => r.id === editing.id ? { ...r, ...form } : r));
      toast({ type: 'success', message: 'Room updated' });
    } else {
      setRooms(p => [{ id: `room-${Date.now()}`, ...form }, ...p]);
      toast({ type: 'success', message: 'Room added successfully' });
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-5 page-enter">
      <PageHeader title={`Rooms & Locations (${rooms.length})`} subtitle="Classroom GPS coordinates & capacity">
        <Btn icon={Plus} onClick={openAdd}>Add Room</Btn>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms.map((room, i) => (
          <motion.div key={room.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 hover:border-slate-300 transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-base font-bold text-slate-900">{room.name}</p>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium"><MapPin className="w-3 h-3" />{room.building}</p>
              </div>
              {typeBadge(room.type)}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg text-slate-600">
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>Capacity: {room.capacity}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-semibold">{room.radius}m radius</span>
              </div>
            </div>

            <div className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2.5 py-1.5 rounded-lg">
              {room.latitude}, {room.longitude}
            </div>

            <div className="flex items-center justify-between">
              <StatusBadge status={room.status} />
              <Btn size="sm" variant="ghost" icon={Edit2} onClick={() => openEdit(room)}>Edit</Btn>
            </div>
          </motion.div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Room' : 'Add Room'}
        footer={<><Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn><Btn onClick={handleSubmit}>{editing ? 'Update' : 'Add Room'}</Btn></>}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Room Name" required><Input required value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} placeholder="Room 204" /></FormField>
            <FormField label="Building"><Input value={form.building} onChange={e => setForm(p=>({...p,building:e.target.value}))} placeholder="Academic Block A" /></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Type"><Select value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}><option>Lecture Hall</option><option>Lab</option><option>Seminar Hall</option></Select></FormField>
            <FormField label="Capacity"><Input type="number" value={form.capacity} onChange={e=>setForm(p=>({...p,capacity:e.target.value}))} min={1} /></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Latitude" hint="Used for GPS geofence"><Input value={form.latitude} onChange={e=>setForm(p=>({...p,latitude:e.target.value}))} placeholder="22.71742" /></FormField>
            <FormField label="Longitude"><Input value={form.longitude} onChange={e=>setForm(p=>({...p,longitude:e.target.value}))} placeholder="73.19881" /></FormField>
          </div>
          <FormField label="Allowed Radius (meters)" hint="Students must be within this distance from the room">
            <Input type="number" value={form.radius} onChange={e=>setForm(p=>({...p,radius:e.target.value}))} min={10} max={500} />
          </FormField>
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-100 text-xs text-blue-700 font-medium">
            ℹ GPS coordinates are used for geofence-based attendance verification by the student mobile app.
          </div>
          <FormField label="Status"><Select value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FormField>
        </form>
      </Modal>
    </div>
  );
}
