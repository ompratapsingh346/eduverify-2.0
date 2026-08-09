/**
 * EduVerify 2.0 — Admin Panel Centralized Mock Data
 * Realistic university-scale data for UI demonstration.
 * Replace with real API calls in Phase 4.
 */

export const mockAdmin = {
  id: 'ADM-001',
  name: 'Dr. Suresh Verma',
  email: 'admin@eduverify.com',
  role: 'Super Administrator',
  avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80',
  phone: '+91 98765 00001',
  university: 'Gyan Sagar University',
  joinedDate: 'January 2022',
};

export const mockDashboardStats = {
  students: 4280,
  faculty: 186,
  classes: 124,
  subjects: 312,
  todayAttendance: 91.6,
  activeSessions: 18,
  presentToday: 3842,
  attendanceAlerts: 47,
};

export const mockDepartments = [
  { id: 'dept-01', code: 'CSE', name: 'Computer Science & Engineering', courses: 8, students: 1240, faculty: 42, status: 'active', hod: 'Dr. Alok Mishra', established: '1998' },
  { id: 'dept-02', code: 'ME',  name: 'Mechanical Engineering',        courses: 6, students: 820,  faculty: 28, status: 'active', hod: 'Dr. Rajeev Kumar',  established: '1998' },
  { id: 'dept-03', code: 'CE',  name: 'Civil Engineering',             courses: 5, students: 710,  faculty: 24, status: 'active', hod: 'Dr. Priya Singh',   established: '2001' },
  { id: 'dept-04', code: 'EE',  name: 'Electrical Engineering',        courses: 7, students: 930,  faculty: 34, status: 'active', hod: 'Dr. Ramesh Gupta',  established: '1999' },
  { id: 'dept-05', code: 'MBA', name: 'Business Administration',       courses: 4, students: 580,  faculty: 22, status: 'active', hod: 'Dr. Neha Sharma',   established: '2005' },
  { id: 'dept-06', code: 'PHY', name: 'Applied Physics',               courses: 3, students: 0,    faculty: 14, status: 'inactive', hod: 'Dr. R. Mehta',    established: '2010' },
];

export const mockCourses = [
  { id: 'c-01', code: 'BTECH-CSE', name: 'B.Tech Computer Science & Engineering', dept: 'CSE', deptId: 'dept-01', duration: '4 Years', students: 1240, semesters: 8, status: 'active' },
  { id: 'c-02', code: 'BTECH-ME',  name: 'B.Tech Mechanical Engineering',          dept: 'ME',  deptId: 'dept-02', duration: '4 Years', students: 820,  semesters: 8, status: 'active' },
  { id: 'c-03', code: 'BTECH-CE',  name: 'B.Tech Civil Engineering',               dept: 'CE',  deptId: 'dept-03', duration: '4 Years', students: 710,  semesters: 8, status: 'active' },
  { id: 'c-04', code: 'BTECH-EE',  name: 'B.Tech Electrical Engineering',          dept: 'EE',  deptId: 'dept-04', duration: '4 Years', students: 930,  semesters: 8, status: 'active' },
  { id: 'c-05', code: 'MBA-GEN',   name: 'MBA General Management',                 dept: 'MBA', deptId: 'dept-05', duration: '2 Years', students: 580,  semesters: 4, status: 'active' },
  { id: 'c-06', code: 'MTECH-CSE', name: 'M.Tech Computer Science',                dept: 'CSE', deptId: 'dept-01', duration: '2 Years', students: 120,  semesters: 4, status: 'active' },
];

export const mockClasses = [
  { id: 'cls-01', batch: 'CSE-7', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', students: 45, year: '2026-27', status: 'active', avgAttendance: 87.4, classTutor: 'Prof. Rajesh Sharma' },
  { id: 'cls-02', batch: 'CSE-7', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'B', students: 44, year: '2026-27', status: 'active', avgAttendance: 82.5, classTutor: 'Prof. Sunita Rao' },
  { id: 'cls-03', batch: 'CSE-6', course: 'B.Tech CSE', courseId: 'c-01', semester: 6, section: 'A', students: 46, year: '2026-27', status: 'active', avgAttendance: 90.1, classTutor: 'Prof. Kiran Das' },
  { id: 'cls-04', batch: 'CSE-6', course: 'B.Tech CSE', courseId: 'c-01', semester: 6, section: 'B', students: 42, year: '2026-27', status: 'active', avgAttendance: 91.0, classTutor: 'Prof. Asha Mehta' },
  { id: 'cls-05', batch: 'CSE-5', course: 'B.Tech CSE', courseId: 'c-01', semester: 5, section: 'A', students: 45, year: '2026-27', status: 'active', avgAttendance: 89.2, classTutor: 'Prof. Vikram Joshi' },
  { id: 'cls-06', batch: 'ME-7',  course: 'B.Tech ME',  courseId: 'c-02', semester: 7, section: 'A', students: 41, year: '2026-27', status: 'active', avgAttendance: 88.0, classTutor: 'Prof. Mohan Lal' },
];

export const mockSubjects = [
  { id: 'sub-01', code: 'CS701', name: 'Database Management System',    course: 'B.Tech CSE', courseId: 'c-01', semester: 7, credits: 4, type: 'Theory',    status: 'active' },
  { id: 'sub-02', code: 'CS702', name: 'Java Programming & OOP',        course: 'B.Tech CSE', courseId: 'c-01', semester: 7, credits: 4, type: 'Theory',    status: 'active' },
  { id: 'sub-03', code: 'CS703', name: 'Operating Systems',             course: 'B.Tech CSE', courseId: 'c-01', semester: 7, credits: 4, type: 'Theory',    status: 'active' },
  { id: 'sub-04', code: 'CS704', name: 'Computer Networks & Security',  course: 'B.Tech CSE', courseId: 'c-01', semester: 7, credits: 3, type: 'Theory',    status: 'active' },
  { id: 'sub-05', code: 'CS705', name: 'Machine Learning',              course: 'B.Tech CSE', courseId: 'c-01', semester: 7, credits: 4, type: 'Theory',    status: 'active' },
  { id: 'sub-06', code: 'CS706', name: 'DBMS Lab',                     course: 'B.Tech CSE', courseId: 'c-01', semester: 7, credits: 2, type: 'Practical', status: 'active' },
  { id: 'sub-07', code: 'CS601', name: 'Software Engineering',          course: 'B.Tech CSE', courseId: 'c-01', semester: 6, credits: 4, type: 'Theory',    status: 'active' },
  { id: 'sub-08', code: 'CS602', name: 'Compiler Design',               course: 'B.Tech CSE', courseId: 'c-01', semester: 6, credits: 3, type: 'Theory',    status: 'active' },
];

export const mockRooms = [
  { id: 'room-01', name: 'Room 204', building: 'Academic Block A', capacity: 60, latitude: 22.71742, longitude: 73.19881, radius: 100, status: 'active', type: 'Lecture Hall' },
  { id: 'room-02', name: 'Room 302', building: 'Academic Block A', capacity: 60, latitude: 22.71745, longitude: 73.19878, radius: 100, status: 'active', type: 'Lecture Hall' },
  { id: 'room-03', name: 'Room 108', building: 'Academic Block B', capacity: 50, latitude: 22.71730, longitude: 73.19860, radius: 100, status: 'active', type: 'Lecture Hall' },
  { id: 'room-04', name: 'Lab 101',  building: 'Computer Lab Block', capacity: 40, latitude: 22.71760, longitude: 73.19900, radius: 80,  status: 'active', type: 'Lab' },
  { id: 'room-05', name: 'Lab 102',  building: 'Computer Lab Block', capacity: 40, latitude: 22.71762, longitude: 73.19902, radius: 80,  status: 'active', type: 'Lab' },
  { id: 'room-06', name: 'Seminar Hall', building: 'Main Block', capacity: 150, latitude: 22.71720, longitude: 73.19850, radius: 150, status: 'active', type: 'Seminar Hall' },
];

export const mockStudents = [
  { id: 'std-01', name: 'Om Pratap Singh',   enrollment: '220101007', roll: '07', email: 'om.singh@student.edu',    phone: '+91 9876543207', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', dept: 'CSE', attendance: 86.4, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
  { id: 'std-02', name: 'Rahul Kumar',       enrollment: '220101012', roll: '12', email: 'rahul.k@student.edu',     phone: '+91 9876543212', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', dept: 'CSE', attendance: 91.2, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
  { id: 'std-03', name: 'Priya Sharma',      enrollment: '220101003', roll: '03', email: 'priya.s@student.edu',     phone: '+91 9876543203', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', dept: 'CSE', attendance: 95.5, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
  { id: 'std-04', name: 'Sneha Verma',       enrollment: '220101009', roll: '09', email: 'sneha.v@student.edu',     phone: '+91 9876543209', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', dept: 'CSE', attendance: 92.0, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
  { id: 'std-05', name: 'Rohit Shah',        enrollment: '220101021', roll: '21', email: 'rohit.sh@student.edu',    phone: '+91 9876543221', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', dept: 'CSE', attendance: 68.2, status: 'active',   faceEnrolled: false, joinDate: 'Aug 2022' },
  { id: 'std-06', name: 'Neha Gupta',        enrollment: '220101015', roll: '15', email: 'neha.g@student.edu',      phone: '+91 9876543215', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', dept: 'CSE', attendance: 71.5, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
  { id: 'std-07', name: 'Vikram Aditya',     enrollment: '220101034', roll: '34', email: 'vikram.a@student.edu',    phone: '+91 9876543234', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'A', dept: 'CSE', attendance: 84.1, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
  { id: 'std-08', name: 'Aditya Raj',        enrollment: '230101001', roll: '01', email: 'aditya.r@student.edu',    phone: '+91 9876543101', course: 'B.Tech CSE', courseId: 'c-01', semester: 6, section: 'B', dept: 'CSE', attendance: 94.0, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2023' },
  { id: 'std-09', name: 'Bhavna Sen',        enrollment: '230101005', roll: '05', email: 'bhavna.s@student.edu',    phone: '+91 9876543105', course: 'B.Tech CSE', courseId: 'c-01', semester: 6, section: 'B', dept: 'CSE', attendance: 89.2, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2023' },
  { id: 'std-10', name: 'Chirag Sethi',      enrollment: '230101011', roll: '11', email: 'chirag.s@student.edu',    phone: '+91 9876543111', course: 'B.Tech CSE', courseId: 'c-01', semester: 6, section: 'B', dept: 'CSE', attendance: 73.5, status: 'active',   faceEnrolled: false, joinDate: 'Aug 2023' },
  { id: 'std-11', name: 'Divya Reddy',       enrollment: '240101014', roll: '14', email: 'divya.r@student.edu',     phone: '+91 9876543214', course: 'B.Tech CSE', courseId: 'c-01', semester: 5, section: 'A', dept: 'CSE', attendance: 88.0, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2024' },
  { id: 'std-12', name: 'Gaurav Mehta',      enrollment: '220101019', roll: '19', email: 'gaurav.m@student.edu',    phone: '+91 9876543219', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'B', dept: 'CSE', attendance: 79.4, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
  { id: 'std-13', name: 'Harsh Vardhan',     enrollment: '220101023', roll: '23', email: 'harsh.v@student.edu',     phone: '+91 9876543223', course: 'B.Tech CSE', courseId: 'c-01', semester: 7, section: 'B', dept: 'CSE', attendance: 69.1, status: 'suspended', faceEnrolled: false, joinDate: 'Aug 2022' },
  { id: 'std-14', name: 'Kavya Nair',        enrollment: '220201008', roll: '08', email: 'kavya.n@student.edu',     phone: '+91 9876543208', course: 'B.Tech ME',  courseId: 'c-02', semester: 7, section: 'A', dept: 'ME',  attendance: 90.8, status: 'active',   faceEnrolled: true,  joinDate: 'Aug 2022' },
];

export const mockFaculty = [
  { id: 'fac-01', name: 'Prof. Rajesh Sharma',  empId: 'FAC-1024', dept: 'CSE', designation: 'Assistant Professor', email: 'r.sharma@eduverify.com',  phone: '+91 9876500001', classes: ['CSE-7A', 'CSE-6B', 'CSE-5A'], subjects: ['DBMS', 'Java', 'OS'],  status: 'active',   avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80', joinDate: 'Aug 2018' },
  { id: 'fac-02', name: 'Prof. Sunita Rao',     empId: 'FAC-1025', dept: 'CSE', designation: 'Associate Professor', email: 's.rao@eduverify.com',     phone: '+91 9876500002', classes: ['CSE-7B', 'CSE-6A'],            subjects: ['ML', 'Python'],       status: 'active',   avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', joinDate: 'Jun 2015' },
  { id: 'fac-03', name: 'Prof. Kiran Das',      empId: 'FAC-1026', dept: 'CSE', designation: 'Assistant Professor', email: 'k.das@eduverify.com',     phone: '+91 9876500003', classes: ['CSE-6A', 'CSE-5A'],            subjects: ['CN', 'Security'],     status: 'active',   avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80', joinDate: 'Jan 2019' },
  { id: 'fac-04', name: 'Prof. Asha Mehta',     empId: 'FAC-1027', dept: 'CSE', designation: 'Professor',          email: 'a.mehta@eduverify.com',   phone: '+91 9876500004', classes: ['CSE-6B'],                       subjects: ['SE', 'CD'],          status: 'active',   avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80', joinDate: 'Mar 2010' },
  { id: 'fac-05', name: 'Prof. Vikram Joshi',   empId: 'FAC-1028', dept: 'ME',  designation: 'Assistant Professor', email: 'v.joshi@eduverify.com',   phone: '+91 9876500005', classes: ['ME-7A'],                        subjects: ['TOM', 'MD'],         status: 'active',   avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80', joinDate: 'Jul 2020' },
  { id: 'fac-06', name: 'Prof. Mohan Lal',      empId: 'FAC-1029', dept: 'ME',  designation: 'Senior Lecturer',    email: 'm.lal@eduverify.com',     phone: '+91 9876500006', classes: ['ME-7A', 'ME-6A'],               subjects: ['Thermodynamics'],    status: 'on_leave', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80', joinDate: 'Sep 2016' },
];

export const mockEnrollments = [
  { id: 'enr-01', student: 'Om Pratap Singh',  enrollment: '220101007', classId: 'cls-01', classBatch: 'CSE-7A', section: 'A', status: 'active',   enrolledDate: '01 Aug 2022' },
  { id: 'enr-02', student: 'Rahul Kumar',      enrollment: '220101012', classId: 'cls-01', classBatch: 'CSE-7A', section: 'A', status: 'active',   enrolledDate: '01 Aug 2022' },
  { id: 'enr-03', student: 'Priya Sharma',     enrollment: '220101003', classId: 'cls-01', classBatch: 'CSE-7A', section: 'A', status: 'active',   enrolledDate: '01 Aug 2022' },
  { id: 'enr-04', student: 'Sneha Verma',      enrollment: '220101009', classId: 'cls-01', classBatch: 'CSE-7A', section: 'A', status: 'active',   enrolledDate: '01 Aug 2022' },
  { id: 'enr-05', student: 'Rohit Shah',       enrollment: '220101021', classId: 'cls-01', classBatch: 'CSE-7A', section: 'A', status: 'suspended',enrolledDate: '01 Aug 2022' },
  { id: 'enr-06', student: 'Aditya Raj',       enrollment: '230101001', classId: 'cls-04', classBatch: 'CSE-6B', section: 'B', status: 'active',   enrolledDate: '01 Aug 2023' },
  { id: 'enr-07', student: 'Bhavna Sen',       enrollment: '230101005', classId: 'cls-04', classBatch: 'CSE-6B', section: 'B', status: 'active',   enrolledDate: '01 Aug 2023' },
];

export const mockAssignments = [
  { id: 'asgn-01', faculty: 'Prof. Rajesh Sharma', facultyId: 'fac-01', classId: 'cls-01', classBatch: 'CSE-7', section: 'A', subjectId: 'sub-01', subject: 'Database Management System', code: 'CS701', year: '2026-27', status: 'active' },
  { id: 'asgn-02', faculty: 'Prof. Rajesh Sharma', facultyId: 'fac-01', classId: 'cls-04', classBatch: 'CSE-6', section: 'B', subjectId: 'sub-02', subject: 'Java Programming & OOP',    code: 'CS702', year: '2026-27', status: 'active' },
  { id: 'asgn-03', faculty: 'Prof. Kiran Das',     facultyId: 'fac-03', classId: 'cls-05', classBatch: 'CSE-5', section: 'A', subjectId: 'sub-03', subject: 'Operating Systems',          code: 'CS703', year: '2026-27', status: 'active' },
  { id: 'asgn-04', faculty: 'Prof. Sunita Rao',    facultyId: 'fac-02', classId: 'cls-02', classBatch: 'CSE-7', section: 'B', subjectId: 'sub-05', subject: 'Machine Learning',           code: 'CS705', year: '2026-27', status: 'active' },
  { id: 'asgn-05', faculty: 'Prof. Asha Mehta',    facultyId: 'fac-04', classId: 'cls-04', classBatch: 'CSE-6', section: 'B', subjectId: 'sub-07', subject: 'Software Engineering',       code: 'CS601', year: '2026-27', status: 'active' },
];

export const mockTimetable = {
  'cls-01': {
    Monday:    [{ id: 't-01', time: '10:00 - 11:00', subject: 'DBMS',    code: 'CS701', faculty: 'Prof. Sharma', room: 'Room 204' }],
    Tuesday:   [{ id: 't-02', time: '12:00 - 01:00', subject: 'Java',    code: 'CS702', faculty: 'Prof. Sharma', room: 'Room 302' }],
    Wednesday: [{ id: 't-03', time: '10:00 - 11:00', subject: 'DBMS',    code: 'CS701', faculty: 'Prof. Sharma', room: 'Room 204' }, { id: 't-04', time: '02:00 - 03:00', subject: 'ML Lab', code: 'CS706', faculty: 'Prof. Rao', room: 'Lab 101' }],
    Thursday:  [{ id: 't-05', time: '09:00 - 10:00', subject: 'Java',    code: 'CS702', faculty: 'Prof. Sharma', room: 'Room 302' }],
    Friday:    [{ id: 't-06', time: '10:00 - 11:00', subject: 'DBMS',    code: 'CS701', faculty: 'Prof. Sharma', room: 'Room 204' }, { id: 't-07', time: '11:00 - 12:00', subject: 'CN', code: 'CS704', faculty: 'Prof. Das', room: 'Room 108' }],
  },
};

export const mockAttendanceSessions = [
  { id: 'sess-01', subject: 'Database Management System', code: 'DBMS', classBatch: 'CSE-7', section: 'A', faculty: 'Prof. Rajesh Sharma', facultyId: 'fac-01', room: 'Room 204', startedAt: '10:02 AM', total: 45, present: 32, absent: 5, pending: 8, rate: 71, status: 'active' },
  { id: 'sess-02', subject: 'Java Programming',           code: 'JAVA', classBatch: 'CSE-6', section: 'B', faculty: 'Prof. Rajesh Sharma', facultyId: 'fac-01', room: 'Room 302', startedAt: '12:02 PM', total: 42, present: 38, absent: 2, pending: 2, rate: 90, status: 'active' },
  { id: 'sess-03', subject: 'Operating Systems',          code: 'OS',   classBatch: 'CSE-5', section: 'A', faculty: 'Prof. Kiran Das',     facultyId: 'fac-03', room: 'Room 108', startedAt: '09:01 AM', total: 45, present: 41, absent: 4, pending: 0, rate: 91, status: 'completed' },
  { id: 'sess-04', subject: 'Machine Learning',           code: 'ML',   classBatch: 'CSE-7', section: 'B', faculty: 'Prof. Sunita Rao',    facultyId: 'fac-02', room: 'Room 204', startedAt: '02:05 PM', total: 44, present: 36, absent: 8, pending: 0, rate: 82, status: 'active' },
  { id: 'sess-05', subject: 'Software Engineering',       code: 'SE',   classBatch: 'CSE-6', section: 'B', faculty: 'Prof. Asha Mehta',    facultyId: 'fac-04', room: 'Lab 101',  startedAt: '03:00 PM', total: 42, present: 40, absent: 1, pending: 1, rate: 95, status: 'active' },
];

export const mockAttendanceRecords = [
  { id: 'rec-01', date: '08 Aug 2026', student: 'Om Pratap Singh',  enrollment: '220101007', classBatch: 'CSE-7', section: 'A', subject: 'DBMS', faculty: 'Prof. Sharma', status: 'present',  markedAt: '10:42 AM', method: 'QR + GPS + Face', dept: 'CSE' },
  { id: 'rec-02', date: '08 Aug 2026', student: 'Rahul Kumar',       enrollment: '220101012', classBatch: 'CSE-7', section: 'A', subject: 'DBMS', faculty: 'Prof. Sharma', status: 'present',  markedAt: '10:42 AM', method: 'QR + GPS + Face', dept: 'CSE' },
  { id: 'rec-03', date: '08 Aug 2026', student: 'Priya Sharma',      enrollment: '220101003', classBatch: 'CSE-7', section: 'A', subject: 'DBMS', faculty: 'Prof. Sharma', status: 'present',  markedAt: '10:43 AM', method: 'QR + GPS + Face', dept: 'CSE' },
  { id: 'rec-04', date: '08 Aug 2026', student: 'Rohit Shah',        enrollment: '220101021', classBatch: 'CSE-7', section: 'A', subject: 'DBMS', faculty: 'Prof. Sharma', status: 'absent',   markedAt: '—',        method: 'Not Scanned',      dept: 'CSE' },
  { id: 'rec-05', date: '08 Aug 2026', student: 'Aditya Raj',        enrollment: '230101001', classBatch: 'CSE-6', section: 'B', subject: 'Java', faculty: 'Prof. Sharma', status: 'present',  markedAt: '12:03 PM', method: 'QR + GPS + Face', dept: 'CSE' },
  { id: 'rec-06', date: '08 Aug 2026', student: 'Chirag Sethi',      enrollment: '230101011', classBatch: 'CSE-6', section: 'B', subject: 'Java', faculty: 'Prof. Sharma', status: 'absent',   markedAt: '—',        method: 'Not Scanned',      dept: 'CSE' },
  { id: 'rec-07', date: '07 Aug 2026', student: 'Om Pratap Singh',  enrollment: '220101007', classBatch: 'CSE-7', section: 'A', subject: 'DBMS', faculty: 'Prof. Sharma', status: 'present',  markedAt: '10:40 AM', method: 'QR + GPS + Face', dept: 'CSE' },
  { id: 'rec-08', date: '07 Aug 2026', student: 'Sneha Verma',       enrollment: '220101009', classBatch: 'CSE-7', section: 'A', subject: 'DBMS', faculty: 'Prof. Sharma', status: 'present',  markedAt: '10:41 AM', method: 'QR + GPS + Face', dept: 'CSE' },
];

export const mockAnalytics = {
  overall: { rate: 91.6, today: 91.6, thisWeek: 89.8, thisMonth: 88.4 },
  weeklyTrend: [
    { day: 'Mon', rate: 92 }, { day: 'Tue', rate: 95 }, { day: 'Wed', rate: 88 },
    { day: 'Thu', rate: 94 }, { day: 'Fri', rate: 91 },
  ],
  departmentComparison: [
    { dept: 'CSE', rate: 91.4 }, { dept: 'ME', rate: 87.6 }, { dept: 'CE', rate: 85.9 },
    { dept: 'EE', rate: 89.7 }, { dept: 'MBA', rate: 92.1 },
  ],
  subjectAttendance: [
    { subject: 'Java Programming',           code: 'CS702', rate: 91.0 },
    { subject: 'Machine Learning',           code: 'CS705', rate: 89.8 },
    { subject: 'Operating Systems',          code: 'CS703', rate: 89.2 },
    { subject: 'Database Management System', code: 'CS701', rate: 87.4 },
    { subject: 'Computer Networks',          code: 'CS704', rate: 82.5 },
  ],
  defaulters: [
    { name: 'Rohit Shah',    enrollment: '220101021', attendance: 68.2, dept: 'CSE' },
    { name: 'Harsh Vardhan', enrollment: '220101023', attendance: 69.1, dept: 'CSE' },
    { name: 'Neha Gupta',    enrollment: '220101015', attendance: 71.5, dept: 'CSE' },
    { name: 'Chirag Sethi',  enrollment: '230101011', attendance: 73.5, dept: 'CSE' },
  ],
};

export const mockNotifications = [
  { id: 'n-01', type: 'warning', title: '47 Students Below 75% Attendance', message: 'Multiple students across CSE, ME departments have fallen below mandatory attendance threshold.', time: '10 min ago', isUnread: true, category: 'attendance' },
  { id: 'n-02', type: 'success', title: 'Prof. Sharma Completed DBMS Attendance', message: 'Database Management System (CSE-7A) attendance session ended. 32/45 students present (71.1%).', time: '24 min ago', isUnread: true, category: 'session' },
  { id: 'n-03', type: 'info',    title: '12 New Students Registered Today', message: 'Self-registration portal activity spike. Review and verify pending accounts.', time: '1 hr ago', isUnread: true, category: 'system' },
  { id: 'n-04', type: 'warning', title: 'CSE-7 Attendance Unusually Low', message: 'CSE-7 Section A average dropped to 71.1%, below the expected 85% threshold for today.', time: '2 hr ago', isUnread: false, category: 'attendance' },
  { id: 'n-05', type: 'success', title: 'Prof. Kiran Das Completed OS Attendance', message: 'Operating Systems (CSE-5A) completed with 41/45 (91.1%) attendance rate.', time: '3 hr ago', isUnread: false, category: 'session' },
  { id: 'n-06', type: 'info',    title: 'Timetable Updated for Monday', message: 'Academic Block Lab Maintenance has shifted Monday slots by 1 hour.', time: 'Yesterday', isUnread: false, category: 'system' },
];

export const mockAuditLogs = [
  { id: 'log-01', timestamp: '2026-08-08 10:42:13', user: 'Prof. Rajesh Sharma', userId: 'fac-01', action: 'START_ATTENDANCE',  entity: 'AttendanceSession', details: 'DBMS — CSE-7A — Room 204', ip: '192.168.1.45' },
  { id: 'log-02', timestamp: '2026-08-08 10:42:48', user: 'Om Pratap Singh',    userId: 'std-01', action: 'MARK_ATTENDANCE',   entity: 'AttendanceRecord',  details: 'PRESENT — DBMS — QR+GPS+Face', ip: '192.168.1.62' },
  { id: 'log-03', timestamp: '2026-08-08 10:43:05', user: 'Priya Sharma',        userId: 'std-03', action: 'MARK_ATTENDANCE',   entity: 'AttendanceRecord',  details: 'PRESENT — DBMS — QR+GPS+Face', ip: '192.168.1.71' },
  { id: 'log-04', timestamp: '2026-08-08 10:50:21', user: 'Admin',               userId: 'adm-01', action: 'CREATE_STUDENT',    entity: 'Student',           details: 'New student: Kavya Nair (220201008)', ip: '192.168.1.1' },
  { id: 'log-05', timestamp: '2026-08-08 09:58:33', user: 'Prof. Kiran Das',     userId: 'fac-03', action: 'END_ATTENDANCE',    entity: 'AttendanceSession', details: 'OS — CSE-5A — Completed 41/45', ip: '192.168.1.88' },
  { id: 'log-06', timestamp: '2026-08-08 09:01:10', user: 'Prof. Kiran Das',     userId: 'fac-03', action: 'START_ATTENDANCE',  entity: 'AttendanceSession', details: 'OS — CSE-5A — Room 108', ip: '192.168.1.88' },
  { id: 'log-07', timestamp: '2026-08-08 08:30:00', user: 'Admin',               userId: 'adm-01', action: 'UPDATE_TIMETABLE',  entity: 'Timetable',         details: 'Monday slots shifted — Lab Maintenance', ip: '192.168.1.1' },
  { id: 'log-08', timestamp: '2026-08-07 14:20:45', user: 'Admin',               userId: 'adm-01', action: 'ASSIGN_FACULTY',    entity: 'FacultyAssignment', details: 'Prof. Sunita Rao → ML (CSE-7B)', ip: '192.168.1.1' },
  { id: 'log-09', timestamp: '2026-08-07 11:02:18', user: 'Rohit Shah',          userId: 'std-05', action: 'LOGIN',             entity: 'Session',           details: 'Student app login (failed — wrong password)', ip: '192.168.1.94' },
  { id: 'log-10', timestamp: '2026-08-07 10:41:22', user: 'Prof. Rajesh Sharma', userId: 'fac-01', action: 'START_ATTENDANCE',  entity: 'AttendanceSession', details: 'Java — CSE-6B — Room 302', ip: '192.168.1.45' },
];

export const mockRecentActivity = [
  { id: 'act-01', type: 'success', message: 'Prof. Sharma started DBMS attendance (CSE-7A)',     time: '2 min ago' },
  { id: 'act-02', type: 'success', message: 'Om Pratap Singh marked attendance via QR + Face',    time: '3 min ago' },
  { id: 'act-03', type: 'info',    message: 'New student registered: Kavya Nair (B.Tech CSE)',    time: '8 min ago' },
  { id: 'act-04', type: 'success', message: 'Prof. Patel completed Java Programming attendance',   time: '15 min ago' },
  { id: 'act-05', type: 'warning', message: 'Attendance below 75% alert — Rohit Shah (CSE-7)',    time: '20 min ago' },
  { id: 'act-06', type: 'info',    message: '18 live attendance sessions currently active',        time: '22 min ago' },
];

export const mockSettings = {
  general: { universityName: 'Gyan Sagar University', timezone: 'Asia/Kolkata', academicYear: '2026-27', semester: 'Odd Semester' },
  attendance: { defaultRadius: 100, qrExpiration: 30, minAttendance: 75, latenessGracePeriod: 10, allowManualOverride: false },
  notifications: { emailAlerts: true, lowAttendanceThreshold: 75, weeklyReport: true, smsSMS: false },
  security: { sessionTimeout: 30, require2FA: false, ipWhitelist: false, auditLogs: true },
};
