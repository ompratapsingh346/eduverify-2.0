import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  Building,
  KeyRound,
  Edit3,
  LogOut,
  ShieldCheck,
  Check,
  X,
  GraduationCap,
} from 'lucide-react';
import TopBar from '../components/TopBar';
import { mockFaculty } from '../data/mockData';

export default function Profile() {
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState(mockFaculty);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [successToast, setSuccessToast] = useState('');

  // Form states
  const [editPhone, setEditPhone] = useState(faculty.phone);
  const [editOffice, setEditOffice] = useState(faculty.office);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setFaculty((prev) => ({ ...prev, phone: editPhone, office: editOffice }));
    setShowEditModal(false);
    setSuccessToast('Profile details updated successfully');
    setTimeout(() => setSuccessToast(''), 3000);
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    setShowPasswordModal(false);
    setOldPassword('');
    setNewPassword('');
    setSuccessToast('Password updated successfully');
    setTimeout(() => setSuccessToast(''), 3000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <TopBar title="Faculty Profile" subtitle="Academic credentials & account management" />

      <div className="p-6 sm:p-8 space-y-6 max-w-4xl mx-auto w-full">
        {/* Toast */}
        <AnimatePresence>
          {successToast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{successToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero Identity Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="w-24 h-24 rounded-3xl overflow-hidden ring-4 ring-indigo-500/20 shadow-md shrink-0">
            <img src={faculty.avatar} alt={faculty.name} className="w-full h-full object-cover" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
              {faculty.employeeId}
            </span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight m-0">{faculty.name}</h2>
            <p className="text-xs font-semibold text-indigo-600">{faculty.designation}</p>
            <p className="text-xs text-slate-500">{faculty.department} Department • {faculty.office}</p>
          </div>
        </div>

        {/* Section 1: Academic Information */}
        <div className="space-y-2">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 px-1">
            Academic Information
          </h3>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <Building className="w-4 h-4 text-indigo-600" />
                Department
              </span>
              <span className="font-bold text-slate-900">{faculty.department}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                Specialization
              </span>
              <span className="font-bold text-slate-900">{faculty.specialization}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500">Service Since</span>
              <span className="font-bold text-indigo-700">{faculty.joiningDate}</span>
            </div>
          </div>
        </div>

        {/* Section 2: Personal Information */}
        <div className="space-y-2">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 px-1">
            Personal Information
          </h3>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-600" />
                Faculty Email
              </span>
              <span className="font-bold text-slate-900 font-mono">{faculty.email}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <Phone className="w-4 h-4 text-indigo-600" />
                Mobile Phone
              </span>
              <span className="font-bold text-slate-900">{faculty.phone}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500">Office Location</span>
              <span className="font-bold text-slate-900">{faculty.office}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="w-full sm:flex-1 py-3 px-4 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-2"
          >
            <Edit3 className="w-4 h-4 text-indigo-600" />
            <span>Edit Contact Info</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="w-full sm:flex-1 py-3 px-4 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4 text-indigo-600" />
            <span>Change Password</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full sm:flex-1 py-3 px-4 rounded-2xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Portal</span>
          </button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 tracking-tight m-0">Edit Contact Details</h3>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Office Room</label>
                  <input
                    type="text"
                    value={editOffice}
                    onChange={(e) => setEditOffice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 tracking-tight m-0">Change Password</h3>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSavePassword} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Update
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
