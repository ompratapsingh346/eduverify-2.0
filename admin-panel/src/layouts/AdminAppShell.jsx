import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import AdminTopBar from '../components/AdminTopBar';
import ToastContainer from '../components/Toast';

const PAGE_META = {
  '/':                      { title: 'Dashboard',           subtitle: 'University overview & live metrics' },
  '/departments':           { title: 'Departments',         subtitle: 'Manage academic departments' },
  '/courses':               { title: 'Courses',             subtitle: 'Course catalog & duration management' },
  '/classes':               { title: 'Classes',             subtitle: 'Class batches, sections & rosters' },
  '/subjects':              { title: 'Subjects',            subtitle: 'Subject catalog & course mapping' },
  '/rooms':                 { title: 'Rooms & Locations',   subtitle: 'Classroom GPS coordinates & capacity' },
  '/students':              { title: 'Student Management',  subtitle: 'Enrolled students & profile management' },
  '/faculty':               { title: 'Faculty Management',  subtitle: 'Faculty profiles & department assignments' },
  '/enrollments':           { title: 'Enrollments',         subtitle: 'Assign students to class batches' },
  '/assignments':           { title: 'Faculty Assignments', subtitle: 'Assign faculty to subjects & classes' },
  '/timetable':             { title: 'Timetable',           subtitle: 'Weekly schedule management' },
  '/attendance/live':       { title: 'Live Sessions',       subtitle: 'Monitor active attendance sessions' },
  '/attendance/records':    { title: 'Attendance Records',  subtitle: 'Historical attendance data' },
  '/attendance/analytics':  { title: 'Attendance Analytics','subtitle': 'University-wide compliance insights' },
  '/notifications':         { title: 'Notifications',       subtitle: 'System alerts & session notifications' },
  '/audit-logs':            { title: 'Audit Logs',          subtitle: 'User actions & system event log' },
  '/profile':               { title: 'Administrator Profile', subtitle: 'Account details & credentials' },
  '/settings':              { title: 'Settings',            subtitle: 'System configuration & attendance rules' },
};

export default function AdminAppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const meta = PAGE_META[pathname] || { title: 'EduVerify Admin', subtitle: '' };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AdminTopBar title={meta.title} subtitle={meta.subtitle} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global toasts */}
      <ToastContainer />
    </div>
  );
}
