import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Mail,
  Phone,
  LogOut,
  KeyRound,
  Edit3,
  Bell,
  Fingerprint,
  BookOpen,
  X,
  Check,
} from 'lucide-react';
import TopHeader from '../components/TopHeader';
import ProfileCard from '../components/ProfileCard';
import PrimaryButton from '../components/PrimaryButton';
import { mockStudent, mockAttendanceSummary } from '../data/mockData';

export default function Profile() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(mockStudent);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');

  // Form states for edit profile
  const [editPhone, setEditPhone] = useState(student.phone);
  const [editEmergency, setEditEmergency] = useState(student.emergencyContact);

  // Form states for password
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleLogout = () => {
    navigate('/login');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setStudent((prev) => ({
      ...prev,
      phone: editPhone,
      emergencyContact: editEmergency,
    }));
    setShowEditModal(false);
    setSaveSuccessMessage('Profile details updated successfully');
    setTimeout(() => setSaveSuccessMessage(''), 3000);
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    setShowPasswordModal(false);
    setOldPassword('');
    setNewPassword('');
    setSaveSuccessMessage('Password changed successfully');
    setTimeout(() => setSaveSuccessMessage(''), 3000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      <TopHeader title="Student Profile" subtitle="Identity & University Credentials" showGreeting={false} />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Toast success message */}
        {saveSuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{saveSuccessMessage}</span>
          </motion.div>
        )}

        {/* Hero Profile Card */}
        <section aria-label="Student Identity Card">
          <ProfileCard student={student} summary={mockAttendanceSummary} />
        </section>

        {/* Section 1: Academic Information */}
        <section aria-label="Academic Information" className="space-y-2">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 px-1">
            Academic Information
          </h3>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 text-xs shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                Course & Degree
              </span>
              <span className="font-semibold text-slate-900 text-right">{student.course}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                Department
              </span>
              <span className="font-semibold text-slate-900">{student.department}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500">Current Batch</span>
              <span className="font-semibold text-indigo-700">{student.batch}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500">Faculty Mentor</span>
              <span className="font-semibold text-slate-900">{student.mentor}</span>
            </div>
          </div>
        </section>

        {/* Section 2: Personal Information */}
        <section aria-label="Personal Information" className="space-y-2">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 px-1">
            Personal Information
          </h3>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 text-xs shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-600" />
                University Email
              </span>
              <span className="font-semibold text-slate-900 truncate max-w-[200px]">{student.email}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-2">
                <Phone className="w-4 h-4 text-indigo-600" />
                Mobile Contact
              </span>
              <span className="font-semibold text-slate-900">{student.phone}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500">Emergency Phone</span>
              <span className="font-semibold text-slate-900">{student.emergencyContact}</span>
            </div>
          </div>
        </section>

        {/* Section 3: Account & Biometric Settings */}
        <section aria-label="Account Settings" className="space-y-2">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 px-1">
            Account & Security Settings
          </h3>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 text-xs shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-emerald-600" />
                <div>
                  <div className="font-semibold text-slate-900">Biometric Face ID</div>
                  <div className="text-[10px] text-slate-500">Verified for EduVerify attendance</div>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                Active
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-600" />
                <div>
                  <div className="font-semibold text-slate-900">Attendance Alerts</div>
                  <div className="text-[10px] text-slate-500">Instant push notifications for sessions</div>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                Enabled
              </span>
            </div>
          </div>
        </section>

        {/* Actions Suite */}
        <div className="pt-2 space-y-2.5">
          <PrimaryButton
            variant="secondary"
            size="md"
            fullWidth
            icon={Edit3}
            onClick={() => setShowEditModal(true)}
          >
            Edit Profile
          </PrimaryButton>

          <PrimaryButton
            variant="outline"
            size="md"
            fullWidth
            icon={KeyRound}
            onClick={() => setShowPasswordModal(true)}
          >
            Change Password
          </PrimaryButton>

          <PrimaryButton
            variant="danger"
            size="md"
            fullWidth
            icon={LogOut}
            onClick={handleLogout}
            className="mt-2"
          >
            Logout
          </PrimaryButton>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 tracking-tight m-0">Edit Profile</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Emergency Contact
                </label>
                <input
                  type="text"
                  value={editEmergency}
                  onChange={(e) => setEditEmergency(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <PrimaryButton type="submit" variant="primary" size="md" className="flex-1">
                  Save Changes
                </PrimaryButton>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 tracking-tight m-0">Change Password</h3>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <PrimaryButton type="submit" variant="primary" size="md" className="flex-1">
                  Update
                </PrimaryButton>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
