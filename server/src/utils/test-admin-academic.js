'use strict';

/**
 * EduVerify 2.0 — Part 6 Admin Academic Management APIs Test Suite
 * Automated verification for CRUD, validation, dependency checks,
 * interval overlap conflict detection, and RBAC authorization.
 */

const BASE_URL = 'http://localhost:5000/api';

async function runAdminAcademicTests() {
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
    console.log(`\n====================================================`);
    console.log(` 🛡️ RUNNING EDUVERIFY 2.0 PART 6 ADMIN BACKEND TESTS`);
    console.log(`====================================================\n`);

    // 1. Login as Admin to get Admin Access Token
    const adminLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@eduverify.local', password: 'password123' }),
    });
    const adminAuth = await adminLogin.json();
    const adminToken = adminAuth.data.accessToken;

    const adminHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`,
    };

    // Login as Student to verify RBAC 403 Forbidden
    const studentLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@eduverify.local', password: 'password123' }),
    });
    const studentAuth = await studentLogin.json();
    const studentToken = studentAuth.data.accessToken;

    // ── Test 1: RBAC Security Guard on Admin APIs ──────────────────────
    const rbacRes = await fetch(`${BASE_URL}/admin/departments`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      rbacRes.status === 403,
      'Test 1: RBAC Guard — Student accessing /api/admin/departments receives 403 FORBIDDEN'
    );

    // ── Test 2: Dashboard Summary API ──────────────────────────────────
    const dashRes = await fetch(`${BASE_URL}/admin/dashboard`, { headers: adminHeaders });
    const dashBody = await dashRes.json();
    assert(
      dashRes.status === 200 &&
      dashBody.data.students >= 0 &&
      dashBody.data.faculty >= 0 &&
      dashBody.data.classes >= 0 &&
      dashBody.data.subjects >= 0,
      'Test 2: GET /api/admin/dashboard returns academic counts'
    );

    // ── Test 3: Departments CRUD & Dependency Check ─────────────────────
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const testDeptCode = `R${randNum}`; // 5 chars

    const deptCreate = await fetch(`${BASE_URL}/admin/departments`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ name: 'Robotics Engineering', code: testDeptCode, description: 'Robotics Dept' }),
    });
    const deptData = await deptCreate.json();
    assert(
      deptCreate.status === 201 && deptData.data.code === testDeptCode,
      'Test 3: POST /api/admin/departments creates a new department (201 Created)'
    );

    const testDeptId = deptData.data._id;

    // Test department list with search
    const deptList = await fetch(`${BASE_URL}/admin/departments?search=${testDeptCode}`, { headers: adminHeaders });
    const deptListBody = await deptList.json();
    assert(
      deptList.status === 200 && deptListBody.data.length === 1,
      'Test 3b: GET /api/admin/departments?search=... filters correctly'
    );

    // Test soft deactivation
    const deptStatus = await fetch(`${BASE_URL}/admin/departments/${testDeptId}/status`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ status: 'INACTIVE' }),
    });
    const deptStatusBody = await deptStatus.json();
    assert(
      deptStatus.status === 200 && deptStatusBody.data.status === 'INACTIVE',
      'Test 3c: PATCH /api/admin/departments/:id/status updates status to INACTIVE'
    );

    // Delete test department (no dependencies)
    const deptDel = await fetch(`${BASE_URL}/admin/departments/${testDeptId}`, {
      method: 'DELETE',
      headers: adminHeaders,
    });
    assert(
      deptDel.status === 200,
      'Test 3d: DELETE /api/admin/departments/:id deletes unused department'
    );

    // ── Test 4: Course Creation & Department Validation ────────────────
    const existingDepts = await fetch(`${BASE_URL}/admin/departments?search=CSE`, { headers: adminHeaders });
    const cseDept = (await existingDepts.json()).data[0];

    const courseCode = `AI${randNum}`;
    const courseCreate = await fetch(`${BASE_URL}/admin/courses`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'M.Tech Artificial Intelligence',
        code: courseCode,
        departmentId: cseDept._id,
        duration: '2 Years',
        totalSemesters: 4,
      }),
    });
    const courseData = await courseCreate.json();
    assert(
      courseCreate.status === 201 && courseData.data.code === courseCode,
      'Test 4: POST /api/admin/courses creates course linked to department'
    );

    const testCourseId = courseData.data._id;

    // ── Test 5: Class Creation & Duplicate Identity Check ───────────────
    const classCreate = await fetch(`${BASE_URL}/admin/classes`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'M.Tech AI - Sem 1 Sec A',
        courseId: testCourseId,
        semester: 1,
        section: 'A',
        academicYear: '2026-27',
      }),
    });
    const classData = await classCreate.json();
    assert(
      classCreate.status === 201 && classData.data.section === 'A',
      'Test 5: POST /api/admin/classes creates a new class'
    );

    const testClassId = classData.data._id;

    // Duplicate class identity check
    const dupClassCreate = await fetch(`${BASE_URL}/admin/classes`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'M.Tech AI - Sem 1 Sec A Dup',
        courseId: testCourseId,
        semester: 1,
        section: 'A',
        academicYear: '2026-27',
      }),
    });
    assert(
      dupClassCreate.status === 409,
      'Test 5b: Duplicate class identity (course+sem+sec+year) rejected with 409 CONFLICT'
    );

    // ── Test 6: Subject Creation & Validation ──────────────────────────
    const subjectCode = `SB${randNum}`;
    const subjectCreate = await fetch(`${BASE_URL}/admin/subjects`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Deep Learning & Neural Networks',
        code: subjectCode,
        courseId: testCourseId,
        semester: 1,
        credits: 4,
        type: 'Theory+Practical',
      }),
    });
    const subjectData = await subjectCreate.json();
    assert(
      subjectCreate.status === 201 && subjectData.data.code === subjectCode,
      'Test 6: POST /api/admin/subjects creates a new subject'
    );

    const testSubjectId = subjectData.data._id;

    // ── Test 7: Room Creation & Lat/Long/Capacity Validation ───────────
    const roomCreate = await fetch(`${BASE_URL}/admin/rooms`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: `AI Lab ${randNum}`,
        building: 'Tech Block B',
        type: 'Lab',
        capacity: 35,
        latitude: 28.6150,
        longitude: 77.2100,
        allowedRadius: 100,
      }),
    });
    const roomData = await roomCreate.json();
    assert(
      roomCreate.status === 201 && roomData.data.capacity === 35,
      'Test 7: POST /api/admin/rooms creates room with geofence coordinates'
    );

    const testRoomId = roomData.data._id;

    // Invalid lat/long room test
    const badRoom = await fetch(`${BASE_URL}/admin/rooms`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Bad Room',
        building: 'Block',
        capacity: -10,
        latitude: 150,
        longitude: -200,
      }),
    });
    assert(
      badRoom.status === 400,
      'Test 7b: Invalid lat/long & negative capacity rejected with 400 Bad Request'
    );

    // ── Test 8: Faculty Creation (Transaction User + FacultyProfile) ────
    const empId = `FC${randNum}`;
    const facultyCreate = await fetch(`${BASE_URL}/admin/faculty`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Dr. Alan Turing',
        email: `turing_${randNum}@eduverify.local`,
        password: 'password123',
        employeeId: empId,
        departmentId: cseDept._id,
        designation: 'Professor',
        officeRoom: 'Room 501',
        qualification: 'Ph.D',
      }),
    });
    const facultyData = await facultyCreate.json();
    assert(
      facultyCreate.status === 201 && facultyData.data.employeeId === empId,
      'Test 8: POST /api/admin/faculty creates User + FacultyProfile in transaction'
    );

    const testFacultyId = facultyData.data.id;

    // ── Test 9: Faculty Assignment (Course Matching) ───────────────────
    const assignCreate = await fetch(`${BASE_URL}/admin/assignments`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        facultyId: testFacultyId,
        classId: testClassId,
        subjectId: testSubjectId,
        academicYear: '2026-27',
      }),
    });
    const assignData = await assignCreate.json();
    assert(
      assignCreate.status === 201 && assignData.success === true,
      'Test 9: POST /api/admin/assignments assigns faculty to subject & class'
    );

    // ── Test 10: Timetable Slot Creation & Conflict Overlap Detection ──
    const slot1 = await fetch(`${BASE_URL}/admin/timetable`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        classId: testClassId,
        subjectId: testSubjectId,
        facultyId: testFacultyId,
        roomId: testRoomId,
        dayOfWeek: 'MONDAY',
        startTime: '10:00',
        endTime: '11:00',
        academicYear: '2026-27',
      }),
    });
    const slot1Data = await slot1.json();
    assert(
      slot1.status === 201 && slot1Data.data.startTime === '10:00',
      'Test 10: POST /api/admin/timetable creates valid 10:00–11:00 slot'
    );

    // Conflict Test: Attempting 10:30–11:30 for same room/faculty/class (Overlapping interval)
    const slotConflict = await fetch(`${BASE_URL}/admin/timetable`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        classId: testClassId,
        subjectId: testSubjectId,
        facultyId: testFacultyId,
        roomId: testRoomId,
        dayOfWeek: 'MONDAY',
        startTime: '10:30',
        endTime: '11:30',
        academicYear: '2026-27',
      }),
    });
    const conflictBody = await slotConflict.json();
    assert(
      slotConflict.status === 409 && conflictBody.code.includes('CONFLICT'),
      'Test 10b: Overlapping timetable slot (10:30–11:30 vs 10:00–11:00) detected & rejected with 409 CONFLICT'
    );

    // Non-overlapping slot: 11:00–12:00 should succeed!
    const slot2 = await fetch(`${BASE_URL}/admin/timetable`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        classId: testClassId,
        subjectId: testSubjectId,
        facultyId: testFacultyId,
        roomId: testRoomId,
        dayOfWeek: 'MONDAY',
        startTime: '11:00',
        endTime: '12:00',
        academicYear: '2026-27',
      }),
    });
    assert(
      slot2.status === 201,
      'Test 10c: Adjacent non-overlapping slot (11:00–12:00) succeeds'
    );

    // ── Test 11: Global Search API ──────────────────────────────────────
    const searchRes = await fetch(`${BASE_URL}/admin/search?q=Turing`, { headers: adminHeaders });
    const searchData = await searchRes.json();
    assert(
      searchRes.status === 200 && searchData.data.faculty.length >= 1,
      'Test 11: GET /api/admin/search?q=Turing returns matching faculty'
    );

    // ── Test 12: Audit Log Creation Verification ────────────────────────
    const auditRes = await fetch(`${BASE_URL}/admin/audit-logs?action=CREATE_TIMETABLE`, { headers: adminHeaders });
    const auditData = await auditRes.json();
    assert(
      auditRes.status === 200 && auditData.data.length >= 1,
      'Test 12: GET /api/admin/audit-logs verifies audit trail entries recorded'
    );

    // ── Test 13: Student Creation & Enrollment ─────────────────────────
    const stuEnrollNo = `ENR${randNum}`;
    const studentCreate = await fetch(`${BASE_URL}/admin/students`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Test Student',
        email: `student_${randNum}@eduverify.local`,
        password: 'password123',
        enrollmentNumber: stuEnrollNo,
        rollNumber: '99',
        departmentId: cseDept._id,
        courseId: testCourseId,
        semester: 1,
        section: 'A',
      }),
    });
    const studentData = await studentCreate.json();
    assert(
      studentCreate.status === 201 && studentData.data.enrollmentNumber === stuEnrollNo,
      'Test 13: POST /api/admin/students creates User + StudentProfile'
    );

    const testStudentId = studentData.data.id;

    // Enroll student in class
    const enrollCreate = await fetch(`${BASE_URL}/admin/enrollments`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        studentId: testStudentId,
        classId: testClassId,
        academicYear: '2026-27',
      }),
    });
    const enrollData = await enrollCreate.json();
    assert(
      enrollCreate.status === 201 && enrollData.success === true,
      'Test 14: POST /api/admin/enrollments enrolls student in class'
    );

    // Duplicate enrollment attempt (should fail 409)
    const dupEnroll = await fetch(`${BASE_URL}/admin/enrollments`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        studentId: testStudentId,
        classId: testClassId,
        academicYear: '2026-27',
      }),
    });
    assert(
      dupEnroll.status === 409,
      'Test 14b: Duplicate student enrollment rejected with 409 CONFLICT'
    );

    console.log(`\n====================================================`);
    console.log(` 📊 SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`====================================================\n`);

  } catch (err) {
    console.error('Test error:', err);
  }
}

runAdminAcademicTests();
