import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  QrCode,
  BookOpen,
  Users,
  MapPin,
  Clock,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import TopBar from '../components/TopBar';
import ConfirmationModal from '../components/ConfirmationModal';
import { mockClasses } from '../data/mockData';

export default function AttendanceSetup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialClassId = searchParams.get('class') || 'cse-7-a';

  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [room, setRoom] = useState('Room 204');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const selectedClass = mockClasses.find((c) => c.id === selectedClassId) || mockClasses[0];

  const handleStartSession = () => {
    setIsStarting(true);
    setTimeout(() => {
      setIsStarting(false);
      navigate('/attendance/session/SESSION-001');
    }, 400);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <TopBar title="Attendance Setup" subtitle="Initialize live session broadcast & QR generation" />

      <div className="p-6 sm:p-8 max-w-3xl mx-auto w-full space-y-6">
        {/* Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6"
        >
          {/* Header */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <QrCode className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight m-0">
                Start Live Attendance
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Generate dynamic biometric attendance session for student verification.
              </p>
            </div>
          </div>

          {/* Setup Form */}
          <div className="space-y-4">
            {/* Select Class */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="select-class">
                Select Class & Batch *
              </label>
              <div className="relative">
                <select
                  id="select-class"
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all"
                >
                  {mockClasses.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.batch} — {cls.section} ({cls.shortName})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Select Subject */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="select-subject">
                Subject Name *
              </label>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>{selectedClass.subject}</span>
                </div>
                <span className="font-mono font-bold text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded">
                  {selectedClass.code}
                </span>
              </div>
            </div>

            {/* Classroom Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="select-room">
                  Assigned Classroom *
                </label>
                <div className="relative flex items-center">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="select-room"
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="e.g. Room 204"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Students Enrolled
                </label>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <Users className="w-4 h-4 text-indigo-600" />
                    <span>Eligible for scan</span>
                  </div>
                  <span className="text-sm font-black text-slate-900 font-mono">
                    {selectedClass.studentsCount} Students
                  </span>
                </div>
              </div>
            </div>

            {/* Security Verification Features preview */}
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-indigo-900">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>EduVerify Multi-Factor Verification Enabled</span>
              </div>
              <ul className="text-[11px] text-indigo-800 space-y-1 list-disc list-inside">
                <li>Dynamic AES-256 encrypted QR Code with 30s auto-rotation</li>
                <li>Campus classroom geofence validation (&lt; 25 meters)</li>
                <li>Real-time anti-proxy liveness check</li>
              </ul>
            </div>
          </div>

          {/* Start CTA Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-wider transition-all shadow-xl shadow-indigo-600/25 active:scale-98 cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>START LIVE ATTENDANCE</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        type="start"
        title="Start Attendance Session?"
        description="Once started, students can scan the QR code and verify attendance from their mobile devices."
        details={{
          batch: selectedClass.batch,
          section: selectedClass.section,
          subject: selectedClass.subject,
          room: room,
          students: `${selectedClass.studentsCount} Students`,
        }}
        confirmLabel={isStarting ? 'INITIALIZING...' : 'Start Session'}
        cancelLabel="Cancel"
        onConfirm={handleStartSession}
        onCancel={() => setShowConfirmModal(false)}
      />
    </div>
  );
}
