'use strict';

/**
 * EduVerify 2.0 — Part 11 Final Attendance Transaction & Duplicate Protection Test Suite
 */

const BASE_URL = 'http://localhost:5000/api';

async function runFinalAttendanceTests() {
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
    console.log(`\n==================================================================`);
    console.log(` 🏆 RUNNING EDUVERIFY 2.0 PART 11 FINAL ATTENDANCE TRANSACTION TESTS`);
    console.log(`==================================================================\n`);

    // 1. Logins
    const facultyLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'prof.sharma@eduverify.com', password: 'password123' }),
    });
    const facultyToken = (await facultyLogin.json()).data.accessToken;
    const facultyHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${facultyToken}` };

    const studentLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'om.pratap@university.edu.in', password: 'password123' }),
    });
    const studentToken = (await studentLogin.json()).data.accessToken;
    const studentHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${studentToken}` };

    const adminLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@eduverify.local', password: 'password123' }),
    });
    const adminToken = (await adminLogin.json()).data.accessToken;
    const adminHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` };

    // Get assigned class & room
    const facClasses = (await (await fetch(`${BASE_URL}/faculty/classes`, { headers: facultyHeaders })).json()).data[0];
    const room = (await (await fetch(`${BASE_URL}/admin/rooms`, { headers: adminHeaders })).json()).data[0];

    const testClassId   = facClasses.classId;
    const testSubjectId = facClasses.subjects[0].id;
    const testRoomId    = room.id || room._id;
    const roomLat       = room.latitude || 28.6139;
    const roomLng       = room.longitude || 77.2090;

    // ── 1. Start Attendance Session ─────────────────────────────────────
    const startRes = await fetch(`${BASE_URL}/faculty/attendance/sessions`, {
      method: 'POST',
      headers: facultyHeaders,
      body: JSON.stringify({ classId: testClassId, subjectId: testSubjectId, roomId: testRoomId }),
    });
    const startData = await startRes.json();
    const sessionId = startData.data.sessionId;
    const qrToken   = startData.data.qrToken;

    // ── 2. Scan QR -> QR_VERIFIED ───────────────────────────────────────
    const scanRes = await fetch(`${BASE_URL}/student/attendance/scan`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ sessionId, qrToken }),
    });
    const verificationId = (await scanRes.json()).data.verificationId;

    // ── 3. Test Confirm Attendance on QR_VERIFIED State (Must Fail) ─────
    const earlyConfirmRes = await fetch(`${BASE_URL}/student/attendance/confirm`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId }),
    });
    const earlyConfirmData = await earlyConfirmRes.json();
    assert(
      earlyConfirmRes.status === 400 && earlyConfirmData.code === 'GPS_VERIFICATION_REQUIRED',
      'Test 1: Confirm attendance prior to GPS verification rejected with 400 GPS_VERIFICATION_REQUIRED'
    );

    // ── 4. Verify GPS -> GPS_VERIFIED ───────────────────────────────────
    await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId, latitude: roomLat, longitude: roomLng, accuracy: 10 }),
    });

    // ── 5. Test Confirm Attendance on GPS_VERIFIED State (Must Fail) ─────
    const midConfirmRes = await fetch(`${BASE_URL}/student/attendance/confirm`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId }),
    });
    const midConfirmData = await midConfirmRes.json();
    assert(
      midConfirmRes.status === 400 && midConfirmData.code === 'FACE_VERIFICATION_REQUIRED',
      'Test 2: Confirm attendance prior to Face verification rejected with 400 FACE_VERIFICATION_REQUIRED'
    );

    // ── 6. Complete Face & Liveness Verification -> FACE_VERIFIED ────────
    const challengeRes = await fetch(`${BASE_URL}/student/attendance/face/challenge`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId }),
    });
    const challenge = (await challengeRes.json()).data.challenge;

    await fetch(`${BASE_URL}/student/attendance/verify-face`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        faceData: { faceCount: 1, qualityPassed: true, descriptor: [0.1, 0.2] },
        livenessData: { action: challenge },
      }),
    });

    // ── 7. Valid Final Attendance Confirmation ──────────────────────────
    const confirmRes = await fetch(`${BASE_URL}/student/attendance/confirm`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId }),
    });
    const confirmData = await confirmRes.json();
    assert(
      confirmRes.status === 201 &&
      confirmData.data.attendanceId &&
      confirmData.data.status === 'PRESENT' &&
      confirmData.data.verificationMethod === 'QR_GPS_FACE',
      'Test 3: Valid final attendance confirmation creates AttendanceRecord (201 Created, status PRESENT, QR_GPS_FACE)'
    );

    // ── 8. Duplicate Protection (Second Tap / Re-confirm) ─────────────
    const dupConfirmRes = await fetch(`${BASE_URL}/student/attendance/confirm`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId }),
    });
    assert(
      dupConfirmRes.status === 409,
      'Test 4: Idempotency & Duplicate Protection — Second confirmation tap rejected with 409 CONFLICT'
    );

    // ── 9. Verify Student Attendance History ────────────────────────────
    const studentHistoryRes = await fetch(`${BASE_URL}/student/attendance`, { headers: studentHeaders });
    const studentHistory = await studentHistoryRes.json();
    const historyList = Array.isArray(studentHistory.data) ? studentHistory.data : (studentHistory.data?.records || []);
    const hasPresentRecord = historyList.some(r => r.status === 'PRESENT');
    assert(
      studentHistoryRes.status === 200 && historyList.length >= 1 && hasPresentRecord,
      'Test 5: GET /api/student/attendance verifies new AttendanceRecord (PRESENT) returned for student'
    );

    // ── 10. Verify Faculty Session Summary API ───────────────────────────
    const summaryRes = await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}/summary`, { headers: facultyHeaders });
    const summaryData = await summaryRes.json();
    assert(
      summaryRes.status === 200 && summaryData.data.present >= 1,
      'Test 6: GET /api/faculty/attendance/sessions/:id/summary verifies real present count updated'
    );

    // ── 11. Verify Faculty Session Student Status List API ──────────────
    const studentsRes = await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}/students`, { headers: facultyHeaders });
    const studentsData = await studentsRes.json();
    const studentsList = Array.isArray(studentsData.data) ? studentsData.data : [];
    const omStudent = studentsList.find(s => s.name === 'Om Pratap Singh');
    assert(
      studentsRes.status === 200 && omStudent && omStudent.attendanceStatus === 'PRESENT',
      'Test 7: GET /api/faculty/attendance/sessions/:id/students verifies student status is PRESENT'
    );

    // ── 12. Verify Audit Log Recorded ────────────────────────────────────
    const auditRes = await fetch(`${BASE_URL}/admin/audit-logs?action=ATTENDANCE_MARKED`, { headers: adminHeaders });
    const auditData = await auditRes.json();
    assert(
      auditRes.status === 200 && auditData.data.length >= 1,
      'Test 8: GET /api/admin/audit-logs verifies ATTENDANCE_MARKED audit entries recorded'
    );

    // Cleanup session
    await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}/end`, { method: 'POST', headers: facultyHeaders });

    console.log(`\n==================================================================`);
    console.log(` 📊 SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`==================================================================\n`);

  } catch (err) {
    console.error('Test error:', err);
  }
}

runFinalAttendanceTests();
