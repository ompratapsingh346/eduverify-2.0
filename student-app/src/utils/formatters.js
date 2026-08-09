/**
 * Formatting and calculation utilities for EduVerify
 */

export function formatPercentage(val) {
  if (val === undefined || val === null) return '0%';
  return `${Number(val).toFixed(1)}%`;
}

export function formatTimeRemaining(seconds) {
  if (seconds <= 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getAttendanceStatusType(percentage) {
  if (percentage >= 75) return 'good_standing';
  if (percentage >= 65) return 'warning';
  return 'critical';
}
