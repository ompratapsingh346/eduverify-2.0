'use strict';

/**
 * EduVerify 2.0 — Face Verification Provider Unit Test Suite
 */

const faceProvider = require('../services/faceProvider');

function runFaceProviderUnitTests() {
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
  console.log(` 👤 RUNNING FACE PROVIDER UNIT TESTS`);
  console.log(`========================================================\n`);

  // 1. Single valid face detection
  try {
    const res = faceProvider.detectAndAnalyzeFace({ faceCount: 1, qualityPassed: true, descriptor: [0.1, 0.2] });
    assert(res.faceCount === 1 && res.qualityPassed === true, 'Test 1: Single valid face detected successfully');
  } catch (e) { assert(false, 'Test 1 failed', e.message); }

  // 2. Multiple faces detection rejection
  try {
    faceProvider.detectAndAnalyzeFace({ faceCount: 2 });
    assert(false, 'Test 2: Multiple faces should throw MULTIPLE_FACES_DETECTED');
  } catch (e) {
    assert(e.code === 'MULTIPLE_FACES_DETECTED', 'Test 2: Multiple faces detected throws MULTIPLE_FACES_DETECTED');
  }

  // 3. No face detected rejection
  try {
    faceProvider.detectAndAnalyzeFace({ faceCount: 0 });
    assert(false, 'Test 3: Zero faces should throw NO_FACE_DETECTED');
  } catch (e) {
    assert(e.code === 'NO_FACE_DETECTED', 'Test 3: Zero faces detected throws NO_FACE_DETECTED');
  }

  // 4. Low image quality rejection
  try {
    faceProvider.detectAndAnalyzeFace({ faceCount: 1, qualityPassed: false });
    assert(false, 'Test 4: Low quality face should throw FACE_QUALITY_TOO_LOW');
  } catch (e) {
    assert(e.code === 'FACE_QUALITY_TOO_LOW', 'Test 4: Low face quality throws FACE_QUALITY_TOO_LOW');
  }

  // 5. Euclidean distance calculation - identical vectors -> 0 distance
  const distIdentical = faceProvider.calculateEuclideanDistance([0.5, 0.5], [0.5, 0.5]);
  assert(distIdentical === 0, 'Test 5: Distance between identical embedding vectors is 0');

  // 6. Similarity threshold comparison - matching distance (< 0.50)
  const matchResult = faceProvider.compareFaces([0.1, 0.2], [0.12, 0.22]);
  assert(matchResult.isMatch === true && matchResult.distance < 0.50, 'Test 6: Close vector distance (< 0.50 threshold) returns isMatch: true');

  // 7. Similarity threshold comparison - non-matching distance (> 0.50)
  const mismatchResult = faceProvider.compareFaces([0.0, 0.0], [0.8, 0.8]);
  assert(mismatchResult.isMatch === false && mismatchResult.distance > 0.50, 'Test 7: Far vector distance (> 0.50 threshold) returns isMatch: false');

  // 8. Liveness challenge verification (valid action matching expected challenge)
  const liveMatch = faceProvider.verifyLiveness({ action: 'BLINK' }, 'BLINK');
  assert(liveMatch === true, 'Test 8: Matching liveness challenge ("BLINK") returns true');

  const liveMismatch = faceProvider.verifyLiveness({ action: 'TURN_LEFT' }, 'SMILE');
  assert(liveMismatch === false, 'Test 9: Mismatched liveness challenge returns false');

  console.log(`\n========================================================`);
  console.log(` 📊 SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================================\n`);
}

runFaceProviderUnitTests();
