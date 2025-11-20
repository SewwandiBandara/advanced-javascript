/**
 * Math Utilities
 * Vector and math helper functions
 */

export class Vector3 {
  /**
   * Add two vectors
   */
  static add(a, b) {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }

  /**
   * Subtract two vectors
   */
  static subtract(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  /**
   * Multiply vector by scalar
   */
  static multiply(v, scalar) {
    return [v[0] * scalar, v[1] * scalar, v[2] * scalar];
  }

  /**
   * Dot product
   */
  static dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  /**
   * Cross product
   */
  static cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  /**
   * Vector length
   */
  static length(v) {
    return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
  }

  /**
   * Normalize vector
   */
  static normalize(v) {
    const len = Vector3.length(v);
    if (len === 0) return [0, 0, 0];
    return Vector3.multiply(v, 1 / len);
  }

  /**
   * Distance between two points
   */
  static distance(a, b) {
    return Vector3.length(Vector3.subtract(a, b));
  }

  /**
   * Linear interpolation
   */
  static lerp(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }
}

/**
 * Clamp value between min and max
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Map value from one range to another
 */
export function map(value, inMin, inMax, outMin, outMax) {
  return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
}

/**
 * Random number between min and max
 */
export function random(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Random integer between min and max (inclusive)
 */
export function randomInt(min, max) {
  return Math.floor(random(min, max + 1));
}

/**
 * Degrees to radians
 */
export function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

/**
 * Radians to degrees
 */
export function toDegrees(radians) {
  return radians * 180 / Math.PI;
}
