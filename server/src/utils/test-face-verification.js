'use strict';

/**
 * EduVerify 2.0 — Part 10 Face Verification + Liveness Integration Test Suite
 */

const BASE_URL = 'http://localhost:5000/api';

async function runFaceVerificationTests() {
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
    console.log(` 👤 RUNNING EDUVERIFY 2.0 PART 10 FACE & LIVENESS VERIFICATION TESTS`);
    console.log(`==================================================================\n`);

    // 1. Logins
    const facultyLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'prof.sharma@eduverify.com', password: 'password123' }),
    });
    const facultyToken = (await facultyLogin.json()).data.accessToken;
    const facultyHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${facultyToken}` };

    // Enrolled student (om.pratap@university.edu.in)
    const studentLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'om.pratap@university.edu.in', password: 'password123' }),
    });
    const studentToken = (await studentLogin.json()).data.accessToken;
    const studentHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${studentToken}` };

    // Unenrolled face student (ananya.gupta@university.edu.in)
    const unEnrolledStudentLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ananya.gupta@university.edu.in', password: 'password123' }),
    });
    const unEnrolledStudentToken = (await unEnrolledStudentLogin.json()).data.accessToken;
    const unEnrolledStudentHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${unEnrolledStudentToken}` };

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

    // ── 1. Start Session ────────────────────────────────────────────────
    const startRes = await fetch(`${BASE_URL}/faculty/attendance/sessions`, {
      method: 'POST',
      headers: facultyHeaders,
      body: JSON.stringify({ classId: testClassId, subjectId: testSubjectId, roomId: testRoomId }),
    });
    const startData = await startRes.json();
    const sessionId = startData.data.sessionId;
    const qrToken   = startData.data.qrToken;

    // ── 2. Student Scans QR -> QR_VERIFIED ──────────────────────────────
    const scanRes = await fetch(`${BASE_URL}/student/attendance/scan`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ sessionId, qrToken }),
    });
    const scanData = await scanRes.json();
    const verificationId = scanData.data.verificationId;

    // ── 3. Test Face Challenge Before GPS Verification (Must Fail) ──────
    const earlyChallengeRes = await fetch(`${BASE_URL}/student/attendance/face/challenge`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId }),
    });
    assert(
      earlyChallengeRes.status === 400,
      'Test 1: Requesting face challenge prior to GPS verification rejected with 400 GPS_VERIFICATION_REQUIRED'
    );

    // ── 4. Student Performs GPS Verification -> GPS_VERIFIED ────────────
    const gpsRes = await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        latitude: roomLat,
        longitude: roomLng,
        accuracy: 10,
      }),
    });
    const gpsData = await gpsRes.json();
    assert(
      gpsRes.status === 200 && gpsData.data.verificationStatus === 'GPS_VERIFIED',
      'Setup: GPS verification completed with status GPS_VERIFIED'
    );

    // ── 5. Issue Liveness Challenge ─────────────────────────────────────
    const challengeRes = await fetch(`${BASE_URL}/student/attendance/face/challenge`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({ verificationId }),
    });
    const challengeData = await challengeRes.json();
    const issuedChallenge = challengeData.data.challenge;

    assert(
      challengeRes.status === 200 &&
      typeof issuedChallenge === 'string' &&
      ['BLINK', 'TURN_LEFT', 'TURN_RIGHT', 'SMILE'].includes(issuedChallenge),
      `Test 2: Liveness challenge issued successfully (received challenge: "${issuedChallenge}")`
    );

    // ── 6. Test Unenrolled Student Face Verification Failure ───────────
    const unEnrolledScanRes = await fetch(`${BASE_URL}/student/attendance/scan`, {
      method: 'POST',
      headers: unEnrolledStudentHeaders,
      body: JSON.stringify({ sessionId, qrToken }),
    });
    const unEnrolledVerifId = (await unEnrolledScanRes.json()).data.verificationId;
    await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: unEnrolledStudentHeaders,
      body: JSON.stringify({ verificationId: unEnrolledVerifId, latitude: roomLat, longitude: roomLng, accuracy: 10 }),
    });

    const unEnrolledFaceRes = await fetch(`${BASE_URL}/student/attendance/face/challenge`, {
      method: 'POST',
      headers: unEnrolledStudentHeaders,
      body: JSON.stringify({ verificationId: unEnrolledVerifId }),
    });
    const unEnrolledFaceData = await unEnrolledFaceRes.json();
    assert(
      unEnrolledFaceRes.status === 409 && unEnrolledFaceData.code === 'FACE_NOT_ENROLLED',
      'Test 3: Face challenge for student without enrolled face rejected with 409 FACE_NOT_ENROLLED'
    );

    // ── 7. Test Face Verification with Mismatched Liveness Challenge ───
    const wrongLivenessRes = await fetch(`${BASE_URL}/student/attendance/verify-face`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        faceData: { faceCount: 1, qualityPassed: true, descriptor: [0.1, 0.2] },
        livenessData: { action: 'WRONG_ACTION' },
      }),
    });
    const wrongLivenessData = await wrongLivenessRes.json();
    assert(
      wrongLivenessRes.status === 400 && wrongLivenessData.code === 'LIVENESS_FAILED',
      'Test 4: Face verification with mismatched liveness action rejected with 400 LIVENESS_FAILED'
    );

    // ── 8. Test Face Verification with Multiple Faces Detected ─────────
    const multiFaceRes = await fetch(`${BASE_URL}/student/attendance/verify-face`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        faceData: { faceCount: 2, qualityPassed: true },
        livenessData: { action: issuedChallenge },
      }),
    });
    const multiFaceData = await multiFaceRes.json();
    assert(
      multiFaceRes.status === 400 && multiFaceData.code === 'MULTIPLE_FACES_DETECTED',
      'Test 5: Face verification with multiple faces rejected with 400 MULTIPLE_FACES_DETECTED'
    );

    // ── 9. Valid Face + Liveness Verification ───────────────────────────
    const validFaceRes = await fetch(`${BASE_URL}/student/attendance/verify-face`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        faceData: { faceCount: 1, qualityPassed: true, descriptor: [0.1, 0.2] },
        livenessData: { action: issuedChallenge },
      }),
    });
    const validFaceData = await validFaceRes.json();
    assert(
      validFaceRes.status === 200 &&
      validFaceData.data.verificationStatus === 'FACE_VERIFIED' &&
      validFaceData.data.nextStep === 'ATTENDANCE',
      'Test 6: Valid Face & Liveness verification succeeds with status FACE_VERIFIED'
    );

    // ── 10. Verify NO AttendanceRecord created for THIS session ─────────
    const stuAttRes = await fetch(`${BASE_URL}/student/attendance`, { headers: studentHeaders });
    const stuAtt = await stuAttRes.json();
    const sessionRecord = stuAtt.data.find(r => r.sessionId === sessionId);
    assert(
      stuAttRes.status === 200 && sessionRecord === undefined,
      'Test 7: Verify NO final AttendanceRecord is created after Face & Liveness verification for active session'
    );

    // ── 11. Audit Log Verification ──────────────────────────────────────
    const auditRes = await fetch(`${BASE_URL}/admin/audit-logs?action=FACE_VERIFICATION_SUCCESS`, { headers: adminHeaders });
    const auditData = await auditRes.json();
    assert(
      auditRes.status === 200 && auditData.data.length >= 1,
      'Test 8: GET /api/admin/audit-logs verifies FACE_VERIFICATION_SUCCESS audit entries recorded'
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

runFaceVerificationTests();
