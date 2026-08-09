'use strict';

/**
 * Convert time string "HH:MM" in 24-hour format to total minutes from midnight.
 * @param {string} timeStr - "HH:MM" e.g. "09:30"
 * @returns {number} minutes e.g. 570
 */
function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

/**
 * Check if two time intervals [start1, end1) and [start2, end2) overlap.
 * @param {string} start1 - HH:MM
 * @param {string} end1   - HH:MM
 * @param {string} start2 - HH:MM
 * @param {string} end2   - HH:MM
 * @returns {boolean} true if intervals overlap, false otherwise
 */
function isTimeOverlapping(start1, end1, start2, end2) {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);

  return s1 < e2 && s2 < e1;
}

module.exports = { timeToMinutes, isTimeOverlapping };
