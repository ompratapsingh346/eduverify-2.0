'use strict';

/**
 * EduVerify 2.0 — Part 7 Student + Faculty Backend APIs Test Suite
 * Automated verification for Student APIs, Faculty APIs, RBAC authorization guards,
 * profile security, and cross-role ownership checks.
 */

const BASE_URL = 'http://localhost:5000/api';

async function runStudentFacultyTests() {
  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(` ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(` ❌ [FAIL] ${testName} ${details ? `(${details})` : ''}`);
      failed++;
    }
  }

  try {
    console.log(`\n========================================================`);
    console.log(` 🎓 RUNNING EDUVERIFY 2.0 PART 7 STUDENT & FACULTY TESTS`);
    console.log(`========================================================\n`);

    // 1. Login as Student
    const studentLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@eduverify.local', password: 'password123' }),
    });
    const studentAuth = await studentLogin.json();
    const studentToken = studentAuth.data.accessToken;
    const studentHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`,
    };

    // 2. Login as Faculty
    const facultyLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'faculty@eduverify.local', password: 'password123' }),
    });
    const facultyAuth = await facultyLogin.json();
    const facultyToken = facultyAuth.data.accessToken;
    const facultyHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${facultyToken}`,
    };

    // ── SECTION A: STUDENT APIs ─────────────────────────────────────────

    // Test 1: Student Dashboard
    const stuDashRes = await fetch(`${BASE_URL}/student/dashboard`, { headers: studentHeaders });
    const stuDash = await stuDashRes.json();
    assert(
      stuDashRes.status === 200 && stuDash.data.student && stuDash.data.today,
      'Test 1: GET /api/student/dashboard returns student profile & today stats'
    );

    // Test 2: Student Profile
    const stuProfRes = await fetch(`${BASE_URL}/student/profile`, { headers: studentHeaders });
    const stuProf = await stuProfRes.json();
    assert(
      stuProfRes.status === 200 && stuProf.data.email === 'student@eduverify.local' && !stuProf.data.passwordHash,
      'Test 2: GET /api/student/profile returns profile data without passwordHash'
    );

    // Test 3: Update Student Profile (phone update allowed, role tamper blocked)
    const updateRes = await fetch(`${BASE_URL}/student/profile`, {
      method: 'PUT',
      headers: studentHeaders,
      body: JSON.stringify({
        phone: '+91 9876543210',
        role: 'ADMIN',
        semester: 8,
      }),
    });
    const updateBody = await updateRes.json();
    assert(
      updateRes.status === 200 && updateBody.data.phone === '+91 9876543210' && updateBody.data.role === 'STUDENT' && updateBody.data.semester === 7,
      'Test 3: PUT /api/student/profile updates safe fields (phone) and ignores tampered role/semester'
    );

    // Test 4: Student Timetable
    const stuTimeRes = await fetch(`${BASE_URL}/student/timetable`, { headers: studentHeaders });
    const stuTime = await stuTimeRes.json();
    assert(
      stuTimeRes.status === 200 && Array.isArray(stuTime.data),
      'Test 4: GET /api/student/timetable returns timetable schedule array'
    );

    // Test 5: Student Today Classes
    const stuTodayRes = await fetch(`${BASE_URL}/student/today`, { headers: studentHeaders });
    const stuToday = await stuTodayRes.json();
    assert(
      stuTodayRes.status === 200 && Array.isArray(stuToday.data),
      "Test 5: GET /api/student/today returns today's classes"
    );

    // Test 6: Student Enrolled Classes
    const stuClassRes = await fetch(`${BASE_URL}/student/classes`, { headers: studentHeaders });
    const stuClass = await stuClassRes.json();
    assert(
      stuClassRes.status === 200 && Array.isArray(stuClass.data),
      'Test 6: GET /api/student/classes returns enrolled classes'
    );

    // Test 7: Student Attendance History (Read-only)
    const stuAttRes = await fetch(`${BASE_URL}/student/attendance`, { headers: studentHeaders });
    const stuAtt = await stuAttRes.json();
    assert(
      stuAttRes.status === 200 && Array.isArray(stuAtt.data) && stuAtt.pagination,
      'Test 7: GET /api/student/attendance returns paginated attendance history'
    );

    // Test 8: Student Attendance Summary
    const stuSumRes = await fetch(`${BASE_URL}/student/attendance/summary`, { headers: studentHeaders });
    const stuSum = await stuSumRes.json();
    assert(
      stuSumRes.status === 200 && stuSum.data.overall !== undefined && Array.isArray(stuSum.data.subjects),
      'Test 8: GET /api/student/attendance/summary returns overall and subject breakdowns'
    );

    // Test 9: Student Notifications
    const stuNotifRes = await fetch(`${BASE_URL}/student/notifications`, { headers: studentHeaders });
    const stuNotif = await stuNotifRes.json();
    assert(
      stuNotifRes.status === 200 && Array.isArray(stuNotif.data),
      'Test 9: GET /api/student/notifications returns student notifications'
    );

    // Test 10: Mark Notifications as Read
    const stuReadRes = await fetch(`${BASE_URL}/student/notifications/read-all`, {
      method: 'PATCH',
      headers: studentHeaders,
    });
    assert(
      stuReadRes.status === 200,
      'Test 10: PATCH /api/student/notifications/read-all marks notifications as read'
    );

    // ── SECTION B: FACULTY APIs ─────────────────────────────────────────

    // Test 11: Faculty Dashboard
    const facDashRes = await fetch(`${BASE_URL}/faculty/dashboard`, { headers: facultyHeaders });
    const facDash = await facDashRes.json();
    assert(
      facDashRes.status === 200 && facDash.data.faculty && facDash.data.today,
      'Test 11: GET /api/faculty/dashboard returns faculty details & today schedule'
    );

    // Test 12: Faculty Profile
    const facProfRes = await fetch(`${BASE_URL}/faculty/profile`, { headers: facultyHeaders });
    const facProf = await facProfRes.json();
    assert(
      facProfRes.status === 200 && facProf.data.email === 'faculty@eduverify.local' && !facProf.data.passwordHash,
      'Test 12: GET /api/faculty/profile returns profile data without passwordHash'
    );

    // Test 13: Update Faculty Profile
    const facUpdateRes = await fetch(`${BASE_URL}/faculty/profile`, {
      method: 'PUT',
      headers: facultyHeaders,
      body: JSON.stringify({
        phone: '+91 9123456789',
        employeeId: 'HACKED-FAC',
      }),
    });
    const facUpdateBody = await facUpdateRes.json();
    assert(
      facUpdateRes.status === 200 && facUpdateBody.data.phone === '+91 9123456789' && facUpdateBody.data.employeeId !== 'HACKED-FAC',
      'Test 13: PUT /api/faculty/profile updates phone and ignores tampered employeeId'
    );

    // Test 14: Faculty Classes
    const facClassRes = await fetch(`${BASE_URL}/faculty/classes`, { headers: facultyHeaders });
    const facClasses = await facClassRes.json();
    assert(
      facClassRes.status === 200 && Array.isArray(facClasses.data) && facClasses.data.length > 0,
      'Test 14: GET /api/faculty/classes returns assigned active classes'
    );

    const assignedClassId = facClasses.data[0].classId;

    // Test 15: Faculty Class Details
    const facDetailRes = await fetch(`${BASE_URL}/faculty/classes/${assignedClassId}`, { headers: facultyHeaders });
    const facDetail = await facDetailRes.json();
    assert(
      facDetailRes.status === 200 && facDetail.data.classId === assignedClassId,
      'Test 15: GET /api/faculty/classes/:classId returns class details'
    );

    // Test 16: Faculty Class Students
    const facStudentsRes = await fetch(`${BASE_URL}/faculty/classes/${assignedClassId}/students`, { headers: facultyHeaders });
    const facStudents = await facStudentsRes.json();
    assert(
      facStudentsRes.status === 200 && Array.isArray(facStudents.data),
      'Test 16: GET /api/faculty/classes/:classId/students returns enrolled students'
    );

    // Test 17: Faculty Timetable
    const facTimeRes = await fetch(`${BASE_URL}/faculty/timetable`, { headers: facultyHeaders });
    const facTime = await facTimeRes.json();
    assert(
      facTimeRes.status === 200 && Array.isArray(facTime.data),
      'Test 17: GET /api/faculty/timetable returns faculty schedule'
    );

    // Test 18: Faculty Today Classes
    const facTodayRes = await fetch(`${BASE_URL}/faculty/today`, { headers: facultyHeaders });
    const facToday = await facTodayRes.json();
    assert(
      facTodayRes.status === 200 && Array.isArray(facToday.data),
      "Test 18: GET /api/faculty/today returns today's faculty classes"
    );

    // Test 19: Faculty Assigned Subjects
    const facSubjRes = await fetch(`${BASE_URL}/faculty/subjects`, { headers: facultyHeaders });
    const facSubj = await facSubjRes.json();
    assert(
      facSubjRes.status === 200 && Array.isArray(facSubj.data),
      'Test 19: GET /api/faculty/subjects returns assigned subjects'
    );

    // Test 20: Faculty Attendance Read APIs
    const facAttHistRes = await fetch(`${BASE_URL}/faculty/attendance/history`, { headers: facultyHeaders });
    const facAttSumRes  = await fetch(`${BASE_URL}/faculty/attendance/summary`, { headers: facultyHeaders });
    assert(
      facAttHistRes.status === 200 && facAttSumRes.status === 200,
      'Test 20: GET /api/faculty/attendance/history & summary return read-only attendance stats'
    );

    // ── SECTION C: RBAC & CROSS-ROLE AUTHORIZATION GUARDS ──────────────

    // Test 21: Student accessing Faculty Endpoint
    const stuToFacRes = await fetch(`${BASE_URL}/faculty/dashboard`, { headers: studentHeaders });
    assert(
      stuToFacRes.status === 403,
      'Test 21: RBAC Guard — Student accessing /api/faculty/dashboard returns 403 FORBIDDEN'
    );

    // Test 22: Faculty accessing Student Endpoint
    const facToStuRes = await fetch(`${BASE_URL}/student/dashboard`, { headers: facultyHeaders });
    assert(
      facToStuRes.status === 403,
      'Test 22: RBAC Guard — Faculty accessing /api/student/dashboard returns 403 FORBIDDEN'
    );

    // Test 23: Student accessing Admin Endpoint
    const stuToAdminRes = await fetch(`${BASE_URL}/admin/dashboard`, { headers: studentHeaders });
    assert(
      stuToAdminRes.status === 403,
      'Test 23: RBAC Guard — Student accessing /api/admin/dashboard returns 403 FORBIDDEN'
    );

    // Test 24: Cross-Faculty Access Control (Unassigned Class)
    const fakeClassId = '654321654321654321654321';
    const unassignedRes = await fetch(`${BASE_URL}/faculty/classes/${fakeClassId}`, { headers: facultyHeaders });
    assert(
      unassignedRes.status === 403,
      'Test 24: Ownership Guard — Faculty accessing unassigned class returns 403 FORBIDDEN'
    );

    console.log(`\n========================================================`);
    console.log(` 📊 SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`========================================================\n`);

  } catch (err) {
    console.error('Test error:', err);
  }
}

runStudentFacultyTests();
