import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  SquareCheck,
  PowerOff,
  Sparkles,
  MapPin,
  Clock,
  Radio,
  Users,
} from 'lucide-react';
import QRCodePlaceholder from '../components/QRCodePlaceholder';
import SessionTimer from '../components/SessionTimer';
import AttendanceMetric from '../components/AttendanceMetric';
import AttendanceProgress from '../components/AttendanceProgress';
import StudentList from '../components/StudentList';
import ConfirmationModal from '../components/ConfirmationModal';
import AttendanceSummary from '../components/AttendanceSummary';
import Toast from '../components/Toast';
import {
  getAttendanceSession,
  refreshQrToken,
  endAttendanceSession,
  getSessionSummary,
  getSessionStudents,
} from '../services/api';
import { mockActiveSession, mockLiveStudents } from '../data/mockData';

export default function LiveAttendanceRoom() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  // Session state
  const [session, setSession] = useState({
    ...mockActiveSession,
    id: sessionId || 'SESSION-001',
    qrToken: 'INITIAL-QR-TOKEN-' + Date.now(),
  });
  const [students, setStudents] = useState(mockLiveStudents);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isSessionCompleted, setIsSessionCompleted] = useState(false);
  const [toast, setToast] = useState(null);
  const [recentlyMarkedId, setRecentlyMarkedId] = useState(null);

  // Poll real session details, summary & student status list every 4 seconds
  useEffect(() => {
    if (isSessionCompleted || !sessionId) return;

    const loadRealSessionData = async () => {
      try {
        const [sessionRes, summaryRes, studentsRes] = await Promise.all([
          getAttendanceSession(sessionId),
          getSessionSummary(sessionId),
          getSessionStudents(sessionId),
        ]);

        if (sessionRes.success && sessionRes.data) {
          const sd = sessionRes.data;
          setSession((prev) => ({
            ...prev,
            id: sd.id || sessionId,
            subjectName: sd.subject?.name || prev.subjectName,
            subjectCode: sd.subject?.code || prev.subjectCode,
            room: sd.room?.name || prev.room,
            totalStudents: summaryRes.data?.totalStudents || sd.totalStudents || prev.totalStudents,
            present: summaryRes.data?.present ?? prev.present,
            absent: summaryRes.data?.absent ?? prev.absent,
            pending: Math.max(0, (summaryRes.data?.totalStudents || prev.totalStudents) - (summaryRes.data?.present || 0)),
          }));
        }

        if (studentsRes.success && Array.isArray(studentsRes.data)) {
          const updatedList = studentsRes.data.map((stu) => ({
            id: stu.studentId || stu.id,
            name: stu.name,
            roll: stu.rollNumber || '00',
            status: stu.attendanceStatus === 'PRESENT' ? 'present' : 'not_marked',
            markedAt: stu.markedAt ? new Date(stu.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
            method: stu.verificationMethod || 'QR + GPS + Face',
          }));
          setStudents(updatedList);
        }
      } catch (err) {
        console.warn('[FACULTY ROOM] Poll error, retaining UI state:', err);
      }
    };

    loadRealSessionData();
    const interval = setInterval(loadRealSessionData, 4000);
    return () => clearInterval(interval);
  }, [sessionId, isSessionCompleted]);

  // Handle automatic QR rotation callback
  const handleQrRefresh = async () => {
    if (!sessionId) return;
    try {
      const res = await refreshQrToken(sessionId);
      if (res.success && res.data?.qrToken) {
        setSession((prev) => ({
          ...prev,
          qrToken: res.data.qrToken,
          qrExpiresAt: res.data.expiresAt,
        }));
      }
    } catch (err) {
      console.warn('[QR REFRESH ERROR]:', err);
    }
  };

  const handleConfirmEnd = async () => {
    setShowEndModal(false);
    setIsSessionCompleted(true);
    if (sessionId) {
      try {
        await endAttendanceSession(sessionId);
      } catch (e) { /* silent catch */ }
    }
  };

  if (isSessionCompleted) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <AttendanceSummary
          session={session}
          onClose={() => navigate('/attendance/history')}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Toast live alert */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Live Session Control Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>LIVE SESSION</span>
              </span>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight m-0 truncate">
                {session.subjectName} ({session.subjectCode})
              </h1>
            </div>
          </div>

          {/* Session Timer & End Attendance Button */}
          <div className="flex items-center gap-2.5 justify-end">
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                {session.room}
              </span>
              <span>•</span>
              <span>Started {session.startedAt}</span>
            </div>

            <SessionTimer initialSeconds={session.durationSeconds || 3600} />

            <button
              type="button"
              onClick={() => setShowEndModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <PowerOff className="w-3.5 h-3.5" />
              <span>END ATTENDANCE</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Live Attendance Body */}
      <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
        {/* Top Control Grid: Left = QR Area, Right = Overview & Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left QR Matrix Area (4 Cols) */}
          <div className="lg:col-span-4 space-y-3">
            <QRCodePlaceholder
              refreshInterval={30}
              sessionId={session.id || sessionId}
              qrToken={session.qrToken}
              onRefresh={handleQrRefresh}
            />
          </div>

          {/* Right Overview Area (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* 4 Detailed Attendance Metrics */}
            <AttendanceMetric
              present={session.present}
              absent={session.absent}
              verifying={session.pending}
              total={session.totalStudents}
            />

            {/* Attendance Progress Bar */}
            <AttendanceProgress
              present={session.present}
              total={session.totalStudents}
            />

            {/* Live Student Table */}
            <StudentList
              students={students}
              recentlyMarkedStudentId={recentlyMarkedId}
            />
          </div>
        </div>
      </div>

      {/* End Attendance Confirmation Modal */}
      <ConfirmationModal
        isOpen={showEndModal}
        type="end"
        title="End Attendance Session?"
        description="Students will no longer be able to scan or verify attendance once this session is closed."
        details={{
          batch: session.classBatch || 'CSE Sem 7',
          section: session.section || 'A',
          subject: session.subjectName,
          students: `${session.totalStudents} Total`,
          present: session.present,
          absent: session.absent,
        }}
        confirmLabel="Confirm & End Attendance"
        cancelLabel="Continue Session"
        onConfirm={handleConfirmEnd}
        onCancel={() => setShowEndModal(false)}
      />
    </div>
  );
}
