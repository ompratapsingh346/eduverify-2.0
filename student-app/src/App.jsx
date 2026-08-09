import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import SubjectDetail from './pages/SubjectDetail';
import History from './pages/History';
import Timetable from './pages/Timetable';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import MarkAttendance from './pages/MarkAttendance';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Unauthenticated Login & Registration Screens */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Core Student Application Shell Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/attendance/mark" element={<MarkAttendance />} />
          <Route path="/attendance/subject/:subjectId" element={<SubjectDetail />} />
          <Route path="/history" element={<History />} />
          <Route path="/timetable" element={<Timetable />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* Fallback to Dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
