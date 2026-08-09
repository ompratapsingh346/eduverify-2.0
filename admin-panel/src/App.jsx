import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminAppShell from './layouts/AdminAppShell';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Departments from './pages/Departments';
import Courses from './pages/Courses';
import Classes from './pages/Classes';
import Subjects from './pages/Subjects';
import Rooms from './pages/Rooms';
import Students from './pages/Students';
import Faculty from './pages/Faculty';
import Enrollments from './pages/Enrollments';
import Assignments from './pages/Assignments';
import Timetable from './pages/Timetable';
import LiveSessions from './pages/LiveSessions';
import AttendanceRecords from './pages/AttendanceRecords';
import AttendanceAnalytics from './pages/AttendanceAnalytics';
import Notifications from './pages/Notifications';
import AuditLogs from './pages/AuditLogs';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Shell */}
        <Route element={<AdminAppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/subjects" element={<Subjects />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/students" element={<Students />} />
          <Route path="/faculty" element={<Faculty />} />
          <Route path="/enrollments" element={<Enrollments />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/timetable" element={<Timetable />} />
          <Route path="/attendance/live" element={<LiveSessions />} />
          <Route path="/attendance/records" element={<AttendanceRecords />} />
          <Route path="/attendance/analytics" element={<AttendanceAnalytics />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
