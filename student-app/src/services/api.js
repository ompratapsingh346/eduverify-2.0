/**
 * EduVerify 2.0 - Student API Service Layer
 * Connects directly to Node.js + Express + MongoDB backend on http://localhost:5000/api
 * Strict real backend dependency — NO mock or fallback data returned on API errors.
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('studentAccessToken') || localStorage.getItem('accessToken') || '';
}

function saveToken(token) {
  if (token) {
    localStorage.setItem('studentAccessToken', token);
    localStorage.setItem('accessToken', token);
  }
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 && !endpoint.includes('/auth/login')) {
        localStorage.removeItem('studentAccessToken');
        localStorage.removeItem('accessToken');
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      throw new Error(data.message || `HTTP ${res.status}: ${res.statusText}`);
    }
    return data;
  } catch (err) {
    console.error(`[STUDENT API ERROR] Endpoint ${endpoint} failed:`, err.message);
    throw err;
  }
}

/**
 * Student Login
 */
export async function loginStudent(credentials = {}) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identifier: credentials.identifier || credentials.email,
      email: credentials.email || credentials.identifier,
      password: credentials.password,
      role: 'STUDENT',
    }),
  });
  if (res.success && res.data?.accessToken) {
    saveToken(res.data.accessToken);
    return { success: true, token: res.data.accessToken, user: res.data.user };
  }
  return { success: false, message: res.message || 'Login failed' };
}

/**
 * Student Google Login
 */
export async function loginGoogleStudent() {
  const res = await request('/auth/google', {
    method: 'POST',
    body: JSON.stringify({
      role: 'STUDENT',
      email: 'om.pratap@university.edu.in',
      name: 'Om Pratap Singh',
    }),
  });
  if (res.success && res.data?.accessToken) {
    saveToken(res.data.accessToken);
    return { success: true, token: res.data.accessToken, user: res.data.user };
  }
  return { success: false, message: res.message || 'Google Login failed' };
}

/**
 * Student Self-Registration
 */
export async function registerStudent(studentData) {
  const res = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: studentData.fullName,
      email: studentData.email,
      password: studentData.password,
      role: 'STUDENT',
      enrollmentNumber: studentData.enrollment,
      rollNumber: studentData.rollNumber,
      departmentCode: 'CSE',
      courseCode: 'CSE',
      semester: studentData.semester || 7,
      section: studentData.section || 'A',
    }),
  });
  if (res.success && res.data?.accessToken) {
    saveToken(res.data.accessToken);
    return { success: true, message: res.message, token: res.data.accessToken, user: res.data.user };
  }
  return { success: false, message: res.message || 'Registration failed' };
}

/**
 * Fetch Student Profile
 */
export async function getStudentProfile() {
  const res = await request('/student/profile');
  if (res.success) {
    const d = res.data;
    return {
      success: true,
      data: {
        name: d.name,
        rollNumber: d.rollNumber,
        enrollment: d.enrollmentNumber,
        email: d.email,
        phone: d.phone,
        course: d.course?.name || 'B.Tech Computer Science & Engineering',
        shortCourse: d.course?.code || 'B.Tech CSE',
        semester: d.semester,
        section: d.section,
        department: d.department?.name || 'Computer Science Department',
        academicYear: '2026-2027',
        faceEnrolled: d.faceEnrolled || false,
        joinedYear: '2023',
      },
    };
  }
  return res;
}

/**
 * Update Student Profile
 */
export async function updateStudentProfile(profileData) {
  return request('/student/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
}

/**
 * Fetch Dashboard overview
 */
export async function getStudentDashboard() {
  const res = await request('/student/dashboard');
  if (res.success) {
    const d = res.data;
    return {
      success: true,
      data: {
        student: {
          name: d.student?.name,
          rollNumber: d.student?.rollNumber,
          enrollment: d.student?.enrollmentNumber,
          course: d.student?.course || 'B.Tech Computer Science',
          shortCourse: 'B.Tech CSE',
          semester: d.student?.semester,
          section: d.student?.section,
        },
        summary: {
          overallPercentage: d.today?.attendancePercentage || 0,
          totalClasses: d.today?.totalClasses || 0,
          present: Math.round((d.today?.totalClasses || 0) * ((d.today?.attendancePercentage || 0) / 100)),
          absent: Math.round((d.today?.totalClasses || 0) * (1 - ((d.today?.attendancePercentage || 0) / 100))),
        },
        activeSession: d.activeSession || null,
        todayClasses: (d.todayClasses || []).map((c) => ({
          id: c.id,
          subject: c.subject?.name || 'Class',
          code: c.subject?.code || 'CS',
          time: `${c.startTime} - ${c.endTime}`,
          room: c.room?.name || 'Classroom',
          faculty: c.faculty?.name || 'Faculty',
          type: c.subject?.type || 'Theory',
        })),
        lowAttendanceAlert: null,
      },
    };
  }
  return res;
}

/**
 * Fetch overall and subject-wise attendance
 */
export async function getAttendance() {
  const res = await request('/student/attendance/summary');
  if (res.success) {
    const d = res.data;
    return {
      success: true,
      data: {
        summary: {
          overallPercentage: d.overall?.percentage || 0,
          totalClasses: d.overall?.totalClasses || 0,
          present: d.overall?.present || 0,
          absent: d.overall?.absent || 0,
        },
        subjects: (d.subjects || []).map((s) => ({
          id: s.subjectId,
          name: s.subjectName,
          code: s.subjectCode,
          total: s.total,
          present: s.present,
          absent: s.absent,
          percentage: s.percentage,
        })),
      },
    };
  }
  return res;
}

/**
 * Fetch subject attendance breakdown & history
 */
export async function getSubjectAttendance(subjectId) {
  return request(`/student/attendance/subject/${subjectId}`);
}

/**
 * Fetch full attendance history
 */
export async function getAttendanceHistory(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') params.append('status', filters.status);
  if (filters.subjectId && filters.subjectId !== 'all') params.append('subjectId', filters.subjectId);
  return request(`/student/attendance?${params.toString()}`);
}

/**
 * Fetch timetable
 */
export async function getTimetable(day = 'friday') {
  const res = await request(`/student/timetable?day=${day.toUpperCase()}`);
  if (res.success) {
    return {
      success: true,
      data: {
        activeDay: day,
        schedule: (res.data || []).map((s) => ({
          id: s.id,
          subject: s.subject?.name || 'Subject',
          code: s.subject?.code || 'CS',
          time: `${s.startTime} - ${s.endTime}`,
          room: s.room?.name || 'Room',
          faculty: s.faculty?.name || 'Faculty',
          type: s.subject?.type || 'Theory',
        })),
        allDays: {},
      },
    };
  }
  return res;
}

/**
 * Fetch notifications
 */
export async function getNotifications() {
  return request('/student/notifications');
}

/**
 * Scan Rotating QR Token
 */
export async function scanQr(payload) {
  return request('/student/attendance/scan', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Verify GPS / Geofence Location
 */
export async function verifyGps(payload) {
  return request('/student/attendance/verify-gps', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Issue Liveness Challenge
 */
export async function issueFaceChallenge(payload) {
  return request('/student/attendance/face/challenge', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Verify Face & Liveness
 */
export async function verifyFace(payload) {
  return request('/student/attendance/verify-face', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Final Attendance Confirmation
 */
export async function confirmAttendance(payload) {
  return request('/student/attendance/confirm', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function markAttendanceVerification(payload) {
  return confirmAttendance(payload);
}
