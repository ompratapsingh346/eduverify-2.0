'use strict';

/**
 * EduVerify 2.0 — Part 8 Attendance Session Engine + Secure Rotating QR Test Suite
 */

const BASE_URL = 'http://localhost:5000/api';

async function runAttendanceEngineTests() {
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
    console.log(` ⏱️ RUNNING EDUVERIFY 2.0 PART 8 ATTENDANCE ENGINE & QR TESTS`);
    console.log(`==================================================================\n`);

    // 1. Login as Faculty (prof.sharma@eduverify.com)
    const facultyLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'prof.sharma@eduverify.com', password: 'password123' }),
    });
    const facultyAuth = await facultyLogin.json();
    const facultyToken = facultyAuth.data.accessToken;
    const facultyHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${facultyToken}`,
    };

    // Clean up any stale active sessions for Faculty A
    const facDashRes = await fetch(`${BASE_URL}/faculty/dashboard`, { headers: facultyHeaders });
    const facDash = await facDashRes.json();
    if (facDash.data?.activeSession?.id) {
      await fetch(`${BASE_URL}/faculty/attendance/sessions/${facDash.data.activeSession.id}/end`, {
        method: 'POST',
        headers: facultyHeaders,
      });
    }

    // Login as Student (om.pratap@university.edu.in - enrolled in Class 7A)
    const studentLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'om.pratap@university.edu.in', password: 'password123' }),
    });
    const studentAuth = await studentLogin.json();
    const studentToken = studentAuth.data.accessToken;
    const studentHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`,
    };

    // Login as another Faculty (prof.desai@eduverify.com)
    const fac2Login = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'prof.desai@eduverify.com', password: 'password123' }),
    });
    const fac2Auth = await fac2Login.json();
    const fac2Token = fac2Auth.data.accessToken;
    const fac2Headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${fac2Token}`,
    };

    // Get Faculty assigned class, subject, and room details from /api/faculty/classes
    const facClassRes = await fetch(`${BASE_URL}/faculty/classes`, { headers: facultyHeaders });
    const facClasses  = await facClassRes.json();
    const assignedClass = facClasses.data[0];

    // Room lookup via admin API (using admin login)
    const adminLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@eduverify.local', password: 'password123' }),
    });
    const adminToken = (await adminLogin.json()).data.accessToken;
    const adminHeaders = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` };
    const roomsRes = await fetch(`${BASE_URL}/admin/rooms`, { headers: adminHeaders });
    const room = (await roomsRes.json()).data[0];

    const testClassId   = assignedClass.classId;
    const testSubjectId = assignedClass.subjects[0].id;
    const testRoomId    = room.id || room._id;

    // ── Test 1: Start Attendance Session ────────────────────────────────
    const startRes = await fetch(`${BASE_URL}/faculty/attendance/sessions`, {
      method: 'POST',
      headers: facultyHeaders,
      body: JSON.stringify({
        classId: testClassId,
        subjectId: testSubjectId,
        roomId: testRoomId,
      }),
    });
    const startData = await startRes.json();
    assert(
      startRes.status === 201 && startData.data?.sessionId && startData.data?.qrToken && startData.data?.status === 'ACTIVE',
      'Test 1: POST /api/faculty/attendance/sessions starts active session & returns raw QR token (201 Created)'
    );

    const sessionId = startData.data.sessionId;
    let currentQrToken = startData.data.qrToken;

    // Verify raw QR token format (64 hex characters)
    assert(
      typeof currentQrToken === 'string' && currentQrToken.length === 64 && /^[0-9a-fA-F]{64}$/.test(currentQrToken),
      'Test 1b: QR token is cryptographically secure 256-bit hexadecimal string'
    );

    // ── Test 2: Active Session Duplicate Protection ──────────────────────
    const dupRes = await fetch(`${BASE_URL}/faculty/attendance/sessions`, {
      method: 'POST',
      headers: facultyHeaders,
      body: JSON.stringify({
        classId: testClassId,
        subjectId: testSubjectId,
        roomId: testRoomId,
      }),
    });
    const dupBody = await dupRes.json();
    assert(
      dupRes.status === 409 && dupBody.code === 'ACTIVE_SESSION_EXISTS',
      'Test 2: Duplicate active session creation rejected with 409 CONFLICT'
    );

    // ── Test 3: Get Active Session Details & Security Verification ─────
    const getRes = await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}`, { headers: facultyHeaders });
    const getBody = await getRes.json();
    assert(
      getRes.status === 200 && getBody.data.id === sessionId && getBody.data.currentQrTokenHash === undefined,
      'Test 3: GET /api/faculty/attendance/sessions/:id returns details without exposing QR token hash'
    );

    // ── Test 4: Refresh QR Token ─────────────────────────────────────────
    const refreshRes = await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}/qr/refresh`, {
      method: 'POST',
      headers: facultyHeaders,
    });
    const refreshData = await refreshRes.json();
    assert(
      refreshRes.status === 200 && refreshData.data.qrToken && refreshData.data.qrToken !== currentQrToken,
      'Test 4: POST /api/faculty/attendance/sessions/:id/qr/refresh rotates and returns new QR token'
    );

    const oldQrToken = currentQrToken;
    currentQrToken = refreshData.data.qrToken;

    // ── Test 5: Refresh QR Ownership Guard ──────────────────────────────
    const fac2RefreshRes = await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}/qr/refresh`, {
      method: 'POST',
      headers: fac2Headers,
    });
    assert(
      fac2RefreshRes.status === 403 || fac2RefreshRes.status === 404,
      'Test 5: Ownership Guard — Faculty B refreshing Faculty A session rejected'
    );

    // ── Test 6: Student QR Scanning (Old Token Failure) ──────────────────
    const oldScanRes = await fetch(`${BASE_URL}/student/attendance/scan`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        sessionId,
        qrToken: oldQrToken,
      }),
    });
    const oldScanBody = await oldScanRes.json();
    assert(
      oldScanRes.status === 401 && oldScanBody.code === 'INVALID_QR_TOKEN',
      'Test 6: Student scan with old rotated QR token rejected with 401 INVALID_QR_TOKEN'
    );

    // ── Test 7: Student QR Scanning (Valid Latest Token) ──────────────────
    const validScanRes = await fetch(`${BASE_URL}/student/attendance/scan`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        sessionId,
        qrToken: currentQrToken,
      }),
    });
    const validScanBody = await validScanRes.json();
    assert(
      validScanRes.status === 200 &&
      validScanBody.data.verificationStatus === 'QR_VERIFIED' &&
      validScanBody.data.nextStep === 'GPS',
      'Test 7: Valid Student QR scan returns 200 OK & verificationStatus QR_VERIFIED'
    );

    // ── Test 8: Student QR Scanning (Unenrolled Student Failure) ──────────
    const randId = Math.floor(1000 + Math.random() * 9000);
    const unEnrolledEmail = `unassigned_${randId}@eduverify.local`;
    await fetch(`${BASE_URL}/admin/students`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        name: 'Unassigned Student',
        email: unEnrolledEmail,
        password: 'password123',
        enrollmentNumber: `NOTENR_${randId}`,
        rollNumber: '99',
      }),
    });

    const unEnrolledStudentLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: unEnrolledEmail, password: 'password123' }),
    });
    const unEnrolledToken = (await unEnrolledStudentLogin.json()).data.accessToken;

    const unEnrolledScanRes = await fetch(`${BASE_URL}/student/attendance/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${unEnrolledToken}` },
      body: JSON.stringify({
        sessionId,
        qrToken: currentQrToken,
      }),
    });
    assert(
      unEnrolledScanRes.status === 403,
      'Test 8: Student scan by non-enrolled student rejected with 403 STUDENT_NOT_ENROLLED'
    );

    // ── Test 9: End Attendance Session ──────────────────────────────────
    const endRes = await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}/end`, {
      method: 'POST',
      headers: facultyHeaders,
    });
    const endBody = await endRes.json();
    assert(
      endRes.status === 200 && endBody.data.status === 'COMPLETED',
      'Test 9: POST /api/faculty/attendance/sessions/:id/end ends session (COMPLETED)'
    );

    // ── Test 10: Scan Ended Session Failure ──────────────────────────────
    const endedScanRes = await fetch(`${BASE_URL}/student/attendance/scan`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        sessionId,
        qrToken: currentQrToken,
      }),
    });
    assert(
      endedScanRes.status === 409,
      'Test 10: QR scan on ended/completed session rejected with 409 SESSION_NOT_ACTIVE'
    );

    // ── Test 11: Refresh Ended Session Failure ───────────────────────────
    const endedRefreshRes = await fetch(`${BASE_URL}/faculty/attendance/sessions/${sessionId}/qr/refresh`, {
      method: 'POST',
      headers: facultyHeaders,
    });
    assert(
      endedRefreshRes.status === 409,
      'Test 11: Refreshing ended session rejected with 409 SESSION_NOT_ACTIVE'
    );

    // ── Test 12: Audit Trail Verification ────────────────────────────────
    const auditRes = await fetch(`${BASE_URL}/admin/audit-logs?action=START_ATTENDANCE_SESSION`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const auditData = await auditRes.json();
    assert(
      auditRes.status === 200 && auditData.data.length >= 1,
      'Test 12: GET /api/admin/audit-logs verifies attendance engine audit logs recorded'
    );

    console.log(`\n==================================================================`);
    console.log(` 📊 SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`==================================================================\n`);

  } catch (err) {
    console.error('Test error:', err);
  }
}

runAttendanceEngineTests();
