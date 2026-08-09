'use strict';

/**
 * EduVerify 2.0 — Part 9 GPS / Geofence Verification Integration Test Suite
 */

const BASE_URL = 'http://localhost:5000/api';

async function runGpsVerificationTests() {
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
    console.log(` 📍 RUNNING EDUVERIFY 2.0 PART 9 GPS & GEOFENCE VERIFICATION TESTS`);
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

    // Room coordinates: room.latitude, room.longitude, room.allowedRadius
    const roomLat    = room.latitude || 28.6139;
    const roomLng    = room.longitude || 77.2090;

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

    assert(
      scanRes.status === 200 && scanData.data.verificationStatus === 'QR_VERIFIED',
      'Setup: QR scan successfully creates verification record with status QR_VERIFIED'
    );

    // ── 3. Test Low Accuracy GPS Failure ────────────────────────────────
    const lowAccRes = await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        latitude: roomLat,
        longitude: roomLng,
        accuracy: 150, // > 100m max accuracy
      }),
    });
    const lowAccData = await lowAccRes.json();
    assert(
      lowAccRes.status === 200 && lowAccData.code === 'GPS_ACCURACY_TOO_LOW' && lowAccData.success === false,
      'Test 1: GPS verification with low accuracy (150m > 100m) rejected with GPS_ACCURACY_TOO_LOW'
    );

    // ── 4. Test Outside Geofence Failure ────────────────────────────────
    const farLat = roomLat + 0.05; // ~5.5 km away
    const farLng = roomLng + 0.05;
    const outsideRes = await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        latitude: farLat,
        longitude: farLng,
        accuracy: 10,
      }),
    });
    const outsideData = await outsideRes.json();
    assert(
      outsideRes.status === 200 && outsideData.code === 'OUTSIDE_GEOFENCE' && outsideData.success === false,
      'Test 2: GPS verification outside geofence boundary rejected with OUTSIDE_GEOFENCE'
    );

    // ── 5. Test Invalid Coordinates Validation ──────────────────────────
    const badLatRes = await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        latitude: 190, // Invalid latitude
        longitude: roomLng,
        accuracy: 10,
      }),
    });
    assert(
      badLatRes.status === 400,
      'Test 3: Invalid latitude (190) rejected with 400 Bad Request'
    );

    // ── 6. Test Valid In-Range GPS Verification ─────────────────────────
    const validLat = roomLat + 0.0001;
    const validLng = roomLng + 0.0001;

    const validGpsRes = await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        latitude: validLat,
        longitude: validLng,
        accuracy: 12,
      }),
    });
    const validGpsData = await validGpsRes.json();
    assert(
      validGpsRes.status === 200 &&
      validGpsData.data.verificationStatus === 'GPS_VERIFIED' &&
      validGpsData.data.nextStep === 'FACE' &&
      validGpsData.data.distanceMeters > 0,
      'Test 4: Valid in-range GPS verification updates status to GPS_VERIFIED & returns distanceMeters'
    );

    // ── 7. Test State Machine Transition Enforcement ───────────────────
    const repeatGpsRes = await fetch(`${BASE_URL}/student/attendance/verify-gps`, {
      method: 'POST',
      headers: studentHeaders,
      body: JSON.stringify({
        verificationId,
        latitude: validLat,
        longitude: validLng,
        accuracy: 12,
      }),
    });
    assert(
      repeatGpsRes.status === 400,
      'Test 5: State Machine — Repeated GPS on GPS_VERIFIED status rejected with 400 QR_VERIFICATION_REQUIRED'
    );

    // ── 8. Verify NO AttendanceRecord created for THIS session ────────
    const stuAttRes = await fetch(`${BASE_URL}/student/attendance`, { headers: studentHeaders });
    const stuAtt = await stuAttRes.json();
    const sessionRecord = stuAtt.data.find(r => r.sessionId === sessionId);
    assert(
      stuAttRes.status === 200 && sessionRecord === undefined,
      'Test 6: Verify NO final AttendanceRecord is created after GPS verification for active session'
    );

    // ── 9. Test Audit Logs for GPS Events ──────────────────────────────
    const auditRes = await fetch(`${BASE_URL}/admin/audit-logs?action=GPS_VERIFICATION_SUCCESS`, { headers: adminHeaders });
    const auditData = await auditRes.json();
    assert(
      auditRes.status === 200 && auditData.data.length >= 1,
      'Test 7: GET /api/admin/audit-logs verifies GPS_VERIFICATION_SUCCESS audit entries recorded'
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

runGpsVerificationTests();
