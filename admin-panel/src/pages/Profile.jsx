import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit3, KeyRound, LogOut, Shield, Building2, Phone, Mail } from 'lucide-react';
import Modal from '../components/Modal';
import { Btn, FormField, Input } from '../components/ui';
import { toast } from '../components/Toast';
import { mockAdmin } from '../data/mockData';

export default function Profile() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState({ ...mockAdmin });
  const [showEdit, setShowEdit] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [editForm, setEditForm] = useState({ name: admin.name, phone: admin.phone });
  const [passForm, setPassForm] = useState({ current: '', next: '', confirm: '' });

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setAdmin(p => ({ ...p, ...editForm }));
    toast({ type: 'success', message: 'Profile updated successfully' });
    setShowEdit(false);
  };

  const handlePassSubmit = (e) => {
    e.preventDefault();
    if (passForm.next !== passForm.confirm) { toast({ type: 'error', message: 'Passwords do not match' }); return; }
    toast({ type: 'success', message: 'Password updated successfully' });
    setPassForm({ current: '', next: '', confirm: '' });
    setShowPass(false);
  };

  return (
    <div className="space-y-5 page-enter max-w-2xl mx-auto">
      {/* Identity card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="w-20 h-20 rounded-2xl ring-4 ring-indigo-100 overflow-hidden shrink-0">
          <img src={admin.avatar} alt={admin.name} className="w-full h-full object-cover" />
        </div>
        <div className="text-center sm:text-left flex-1">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">{admin.name}</h2>
          <span className="inline-block mt-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">{admin.role}</span>
          <p className="text-xs text-slate-500 font-medium mt-2">{admin.university}</p>
          <p className="text-xs text-slate-400 font-mono mt-0.5">{admin.id}</p>
        </div>
        <p className="text-xs text-slate-400 font-medium sm:self-start">Since {admin.joinedDate}</p>
      </div>

      {/* Account Details */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 m-0">Account Details</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { icon: Mail, label: 'Email', value: admin.email },
            { icon: Phone, label: 'Phone', value: admin.phone },
            { icon: Shield, label: 'Role', value: admin.role },
            { icon: Building2, label: 'University', value: admin.university },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 px-5 py-3 text-xs">
              <Icon className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-slate-500 font-medium w-24 shrink-0">{label}</span>
              <span className="font-semibold text-slate-900">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 m-0">Security</h3>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between px-5 py-3 text-xs">
            <div>
              <p className="font-semibold text-slate-900">Password</p>
              <p className="text-slate-400 font-mono tracking-widest mt-0.5">••••••••</p>
            </div>
          </div>
          <div className="flex items-center justify-between px-5 py-3 text-xs">
            <span className="font-semibold text-slate-900">Two-Factor Authentication</span>
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded border bg-slate-100 text-slate-500 border-slate-200">Disabled</span>
          </div>
          <div className="flex items-center justify-between px-5 py-3 text-xs">
            <span className="font-semibold text-slate-900">Last Login</span>
            <span className="font-mono text-slate-500">08 Aug 2026, 09:30 AM</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <Btn icon={Edit3} variant="secondary" onClick={() => setShowEdit(true)}>Edit Profile</Btn>
        <Btn icon={KeyRound} variant="secondary" onClick={() => setShowPass(true)}>Change Password</Btn>
        <Btn icon={LogOut} variant="danger" onClick={() => navigate('/login')}>Logout</Btn>
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Profile"
        footer={<><Btn variant="secondary" onClick={() => setShowEdit(false)}>Cancel</Btn><Btn onClick={handleEditSubmit}>Save Changes</Btn></>}>
        <form onSubmit={handleEditSubmit} className="space-y-3">
          <FormField label="Display Name"><Input value={editForm.name} onChange={e => setEditForm(p=>({...p,name:e.target.value}))} /></FormField>
          <FormField label="Phone"><Input value={editForm.phone} onChange={e => setEditForm(p=>({...p,phone:e.target.value}))} /></FormField>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal isOpen={showPass} onClose={() => setShowPass(false)} title="Change Password"
        footer={<><Btn variant="secondary" onClick={() => setShowPass(false)}>Cancel</Btn><Btn onClick={handlePassSubmit}>Update Password</Btn></>}>
        <form onSubmit={handlePassSubmit} className="space-y-3">
          <FormField label="Current Password"><Input type="password" value={passForm.current} onChange={e => setPassForm(p=>({...p,current:e.target.value}))} placeholder="••••••••" /></FormField>
          <FormField label="New Password"><Input type="password" value={passForm.next} onChange={e => setPassForm(p=>({...p,next:e.target.value}))} placeholder="••••••••" /></FormField>
          <FormField label="Confirm Password"><Input type="password" value={passForm.confirm} onChange={e => setPassForm(p=>({...p,confirm:e.target.value}))} placeholder="••••••••" /></FormField>
        </form>
      </Modal>
    </div>
  );
}
