'use strict';

/**
 * EduVerify 2.0 — Geolocation & Haversine Distance Unit Test Suite
 */

const {
  isValidLatitude, isValidLongitude, calculateDistanceMeters
} = require('./geolocation');

function runGeolocationUnitTests() {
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

  console.log(`\n========================================================`);
  console.log(` 📐 RUNNING GEOLOCATION & HAVERSINE UNIT TESTS`);
  console.log(`========================================================\n`);

  // 1. Latitude validation tests
  assert(isValidLatitude(0) === true, 'Test 1: Latitude 0 is valid');
  assert(isValidLatitude(28.6139) === true, 'Test 2: Latitude 28.6139 (Delhi) is valid');
  assert(isValidLatitude(-90) === true, 'Test 3: Latitude -90 (South Pole) is valid');
  assert(isValidLatitude(90) === true, 'Test 4: Latitude 90 (North Pole) is valid');
  assert(isValidLatitude(90.1) === false, 'Test 5: Latitude 90.1 is invalid');
  assert(isValidLatitude(-91) === false, 'Test 6: Latitude -91 is invalid');
  assert(isValidLatitude(NaN) === false, 'Test 7: Latitude NaN is invalid');
  assert(isValidLatitude(Infinity) === false, 'Test 8: Latitude Infinity is invalid');
  assert(isValidLatitude(null) === false, 'Test 9: Latitude null is invalid');

  // 2. Longitude validation tests
  assert(isValidLongitude(0) === true, 'Test 10: Longitude 0 is valid');
  assert(isValidLongitude(77.2090) === true, 'Test 11: Longitude 77.2090 is valid');
  assert(isValidLongitude(-180) === true, 'Test 12: Longitude -180 is valid');
  assert(isValidLongitude(180) === true, 'Test 13: Longitude 180 is valid');
  assert(isValidLongitude(180.1) === false, 'Test 14: Longitude 180.1 is invalid');
  assert(isValidLongitude(-181) === false, 'Test 15: Longitude -181 is invalid');
  assert(isValidLongitude(NaN) === false, 'Test 16: Longitude NaN is invalid');

  // 3. Haversine distance calculation tests
  // Test A: Same point -> 0 meters
  const distSame = calculateDistanceMeters(28.6139, 77.2090, 28.6139, 77.2090);
  assert(distSame === 0, 'Test 17: Distance between identical points is 0 meters');

  // Test B: Close points (~15-25 meters apart)
  // 28.6139, 77.2090 to 28.6140, 77.2091
  const distClose = calculateDistanceMeters(28.6139, 77.2090, 28.6140, 77.2091);
  assert(distClose > 10 && distClose < 25, `Test 18: Close points distance is ~15-25 meters (got ${distClose}m)`);

  // Test C: Known distance (~1.34 km = ~1340 meters)
  // 28.6139, 77.2090 (Connaught Place area) to 28.6250, 77.2090
  const distKnown = calculateDistanceMeters(28.6139, 77.2090, 28.6250, 77.2090);
  assert(distKnown >= 1200 && distKnown <= 1300, `Test 19: Known distance ~1234m (got ${distKnown}m)`);

  console.log(`\n========================================================`);
  console.log(` 📊 SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================================\n`);
}

runGeolocationUnitTests();
