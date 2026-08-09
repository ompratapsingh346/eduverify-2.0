import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import FacultyAppShell from './layouts/FacultyAppShell';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Classes from './pages/Classes';
import AttendanceSetup from './pages/AttendanceSetup';
import LiveAttendanceRoom from './pages/LiveAttendanceRoom';
import AttendanceHistory from './pages/AttendanceHistory';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';

/**
 * EduVerify 2.0 — Faculty App Router
 *
 * Protected routes are wrapped inside FacultyAppShell (sidebar + topbar layout).
 * Login is standalone with no shell.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ——— Standalone Auth Routes (no shell) ——— */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ——— Faculty App Shell (Sidebar + TopBar Layout) ——— */}
        <Route element={<FacultyAppShell />}>
          {/* Dashboard */}
          <Route index element={<Dashboard />} />

          {/* Classes */}
          <Route path="/classes" element={<Classes />} />

          {/* Attendance Setup & Start */}
          <Route path="/attendance" element={<AttendanceSetup />} />
          <Route path="/attendance/start" element={<AttendanceSetup />} />

          {/* Live Session Control Room */}
          <Route path="/attendance/session/:sessionId" element={<LiveAttendanceRoom />} />

          {/* Attendance History & Archive */}
          <Route path="/attendance/history" element={<AttendanceHistory />} />

          {/* Reports & Analytics */}
          <Route path="/reports" element={<Reports />} />

          {/* Faculty Profile */}
          <Route path="/profile" element={<Profile />} />

          {/* Notifications */}
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* ——— Fallback redirect ——— */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
