'use strict';

/**
 * Geolocation & Haversine Distance Calculation Utility
 */

/**
 * Validate latitude value (-90 to +90 degrees)
 * @param {number} lat
 * @returns {boolean}
 */
function isValidLatitude(lat) {
  return (
    typeof lat === 'number' &&
    !isNaN(lat) &&
    isFinite(lat) &&
    lat >= -90 &&
    lat <= 90
  );
}

/**
 * Validate longitude value (-180 to +180 degrees)
 * @param {number} lng
 * @returns {boolean}
 */
function isValidLongitude(lng) {
  return (
    typeof lng === 'number' &&
    !isNaN(lng) &&
    isFinite(lng) &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Convert degrees to radians.
 */
function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculate Great-Circle distance between two sets of GPS coordinates (latitude, longitude)
 * using the Haversine formula.
 * @param {number} lat1 Latitude of point 1
 * @param {number} lon1 Longitude of point 1
 * @param {number} lat2 Latitude of point 2
 * @param {number} lon2 Longitude of point 2
 * @returns {number} Distance in meters rounded to 1 decimal place
 */
function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  if (!isValidLatitude(lat1) || !isValidLongitude(lon1)) {
    throw new Error('Invalid origin coordinates for distance calculation');
  }
  if (!isValidLatitude(lat2) || !isValidLongitude(lon2)) {
    throw new Error('Invalid destination coordinates for distance calculation');
  }

  const EARTH_RADIUS_METERS = 6371000; // Mean radius of Earth in meters

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const radLat1 = toRadians(lat1);
  const radLat2 = toRadians(lat2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = EARTH_RADIUS_METERS * c;

  return parseFloat(distance.toFixed(1));
}

module.exports = {
  isValidLatitude,
  isValidLongitude,
  calculateDistanceMeters,
};
