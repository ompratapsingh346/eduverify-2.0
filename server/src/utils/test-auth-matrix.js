'use strict';

/**
 * EduVerify 2.0 — Part 5 Automated Test Matrix Runner
 * Executes all 17 Auth & RBAC tests plus Security assertions.
 */

const BASE_URL = 'http://localhost:5000/api';

async function runTestMatrix() {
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
    console.log(` 🛡️ RUNNING EDUVERIFY 2.0 AUTH & RBAC TEST MATRIX`);
    console.log(`====================================================\n`);

    // ── Test 1: Valid Student Login ─────────────────────────────────────
    const res1 = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@eduverify.local', password: 'password123' }),
    });
    const body1 = await res1.json();
    assert(
      res1.status === 200 &&
      body1.success === true &&
      body1.data.user.role === 'STUDENT' &&
      !!body1.data.accessToken &&
      !!body1.data.refreshToken &&
      body1.data.user.passwordHash === undefined,
      'Test 1: Valid Student Login (200, tokens returned, STUDENT role, no passwordHash)'
    );

    const studentAccessToken = body1.data.accessToken;
    const studentRefreshToken = body1.data.refreshToken;

    // ── Test 2: Valid Faculty Login ─────────────────────────────────────
    const res2 = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'faculty@eduverify.local', password: 'password123' }),
    });
    const body2 = await res2.json();
    assert(
      res2.status === 200 && body2.data.user.role === 'FACULTY',
      'Test 2: Valid Faculty Login (200, FACULTY role)'
    );

    const facultyAccessToken = body2.data.accessToken;

    // ── Test 3: Valid Admin Login ───────────────────────────────────────
    const res3 = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@eduverify.local', password: 'password123' }),
    });
    const body3 = await res3.json();
    assert(
      res3.status === 200 && body3.data.user.role === 'ADMIN',
      'Test 3: Valid Admin Login (200, ADMIN role)'
    );

    const adminAccessToken = body3.data.accessToken;

    // ── Test 4: Wrong Password ──────────────────────────────────────────
    const res4 = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@eduverify.local', password: 'wrongpassword' }),
    });
    const body4 = await res4.json();
    assert(
      res4.status === 401 && body4.message === 'Invalid email or password.',
      'Test 4: Wrong Password (401, generic message)'
    );

    // ── Test 5: Unknown Email ───────────────────────────────────────────
    const res5 = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unknown@eduverify.local', password: 'password123' }),
    });
    const body5 = await res5.json();
    assert(
      res5.status === 401 && body5.message === 'Invalid email or password.',
      'Test 5: Unknown Email (401, generic message preventing enumeration)'
    );

    // ── Test 6: Missing Password ────────────────────────────────────────
    const res6 = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@eduverify.local' }),
    });
    const body6 = await res6.json();
    assert(
      res6.status === 400 && body6.code === 'MISSING_PASSWORD',
      'Test 6: Missing Password (400 Bad Request)'
    );

    // ── Test 7: Missing Authorization Header ────────────────────────────
    const res7 = await fetch(`${BASE_URL}/auth/me`);
    const body7 = await res7.json();
    assert(
      res7.status === 401 && body7.code === 'AUTH_REQUIRED',
      'Test 7: Missing Authorization Header (401 AUTH_REQUIRED)'
    );

    // ── Test 8: Invalid Access Token ────────────────────────────────────
    const res8 = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: 'Bearer invalid_token_xyz_123' },
    });
    const body8 = await res8.json();
    assert(
      res8.status === 401 && body8.code === 'INVALID_TOKEN',
      'Test 8: Invalid Access Token (401 INVALID_TOKEN)'
    );

    // ── Test 9: Student Accessing Faculty Route ────────────────────────
    const res9 = await fetch(`${BASE_URL}/test/faculty`, {
      headers: { Authorization: `Bearer ${studentAccessToken}` },
    });
    const body9 = await res9.json();
    assert(
      res9.status === 403 && body9.code === 'FORBIDDEN',
      'Test 9: Student Accessing Faculty Route (403 FORBIDDEN)'
    );

    // ── Test 10: Student Accessing Admin Route ─────────────────────────
    const res10 = await fetch(`${BASE_URL}/test/admin`, {
      headers: { Authorization: `Bearer ${studentAccessToken}` },
    });
    const body10 = await res10.json();
    assert(
      res10.status === 403 && body10.code === 'FORBIDDEN',
      'Test 10: Student Accessing Admin Route (403 FORBIDDEN)'
    );

    // ── Test 11: Faculty Accessing Admin Route ─────────────────────────
    const res11 = await fetch(`${BASE_URL}/test/admin`, {
      headers: { Authorization: `Bearer ${facultyAccessToken}` },
    });
    const body11 = await res11.json();
    assert(
      res11.status === 403 && body11.code === 'FORBIDDEN',
      'Test 11: Faculty Accessing Admin Route (403 FORBIDDEN)'
    );

    // ── Test 12: Correct Role Access ────────────────────────────────────
    const res12a = await fetch(`${BASE_URL}/test/student`, {
      headers: { Authorization: `Bearer ${studentAccessToken}` },
    });
    const res12b = await fetch(`${BASE_URL}/test/faculty`, {
      headers: { Authorization: `Bearer ${facultyAccessToken}` },
    });
    const res12c = await fetch(`${BASE_URL}/test/admin`, {
      headers: { Authorization: `Bearer ${adminAccessToken}` },
    });
    assert(
      res12a.status === 200 && res12b.status === 200 && res12c.status === 200,
      'Test 12: Correct Role Accessing Protected Routes (All 200 OK)'
    );

    // ── Test 13: /api/auth/me ───────────────────────────────────────────
    const res13 = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${studentAccessToken}` },
    });
    const body13 = await res13.json();
    assert(
      res13.status === 200 &&
      body13.data.email === 'student@eduverify.local' &&
      body13.data.role === 'STUDENT' &&
      body13.data.studentProfile !== undefined &&
      body13.data.passwordHash === undefined,
      'Test 13: /api/auth/me Profile Enrichment (200 OK, studentProfile attached, no secrets)'
    );

    // ── Test 14: Refresh Token Rotation ────────────────────────────────
    const res14 = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: studentRefreshToken }),
    });
    const body14 = await res14.json();
    assert(
      res14.status === 200 &&
      !!body14.data.accessToken &&
      !!body14.data.refreshToken &&
      body14.data.refreshToken !== studentRefreshToken,
      'Test 14: Refresh Token Rotation (200 OK, new access + new refresh token issued)'
    );

    const newStudentRefreshToken = body14.data.refreshToken;

    // ── Test 15: Reuse Old Revoked Refresh Token ────────────────────────
    const res15 = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: studentRefreshToken }), // old token
    });
    const body15 = await res15.json();
    assert(
      res15.status === 401 && body15.code === 'INVALID_REFRESH_TOKEN',
      'Test 15: Reuse Old Revoked Refresh Token (401 INVALID_REFRESH_TOKEN)'
    );

    // ── Test 16: Logout ────────────────────────────────────────────────
    const res16 = await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: newStudentRefreshToken }),
    });
    const body16 = await res16.json();
    assert(
      res16.status === 200 && body16.success === true,
      'Test 16: Logout (200 OK, refresh token revoked)'
    );

    // ── Test 17: Refresh After Logout ──────────────────────────────────
    const res17 = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: newStudentRefreshToken }),
    });
    const body17 = await res17.json();
    assert(
      res17.status === 401 && body17.code === 'INVALID_REFRESH_TOKEN',
      'Test 17: Refresh After Logout (401 INVALID_REFRESH_TOKEN)'
    );

    // ── Security Test: Request Body Role Injection Attack ───────────────
    const resSec = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@eduverify.local', password: 'password123', role: 'ADMIN' }),
    });
    const bodySec = await resSec.json();
    assert(
      resSec.status === 200 && bodySec.data.user.role === 'STUDENT',
      'Security Test: Role override in request body ignored (remains STUDENT)'
    );

    console.log(`\n====================================================`);
    console.log(` 📊 SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`====================================================\n`);

  } catch (err) {
    console.error('Test script error:', err);
  }
}

runTestMatrix();
