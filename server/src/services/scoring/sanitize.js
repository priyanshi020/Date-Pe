import { clamp } from '../../utils/math.js';
import { AUTH_PENALTY, ENUMS, MOD_TEXT } from './constants.js';

const isPlainObject = (value) => value !== null && typeof value === 'object';

/**
 * Validate and repair what the AI returned, so a bad response can never crash the scorer
 * or inject odd values. Unknown enum values are dropped. Contradictions are fixed.
 *
 * @returns {object|null} clean observations, or null if the input is unusable
 */
export function sanitizeObservations(raw) {
  if (!isPlainObject(raw)) return null;

  const clean = {};

  for (const [field, allowed] of Object.entries(ENUMS)) {
    clean[field] = allowed.includes(raw[field]) ? raw[field] : undefined;
  }

  clean.people_count = Number.isInteger(raw.people_count) ? clamp(raw.people_count, 0, 20) : 1;
  clean.face_height_pct = Number.isFinite(raw.face_height_pct)
    ? clamp(raw.face_height_pct, 0, 100)
    : undefined;
  clean.authenticity_concerns = (
    Array.isArray(raw.authenticity_concerns) ? raw.authenticity_concerns : []
  ).filter((concern) => AUTH_PENALTY[concern]);
  clean.moderation = (Array.isArray(raw.moderation) ? raw.moderation : []).filter(
    (flag) => MOD_TEXT[flag],
  );

  if (clean.face_visible === undefined) {
    clean.face_visible = clean.people_count === 0 ? 'none' : 'full';
  }

  // If the model says "no face", ignore any face-dependent answers that contradict it.
  if (clean.face_visible === 'none') {
    clean.eyes = undefined;
    clean.expression = undefined;
    clean.eye_contact = undefined;
  }

  return clean;
}

/** Validate the numbers the browser measured, clamping them to sane ranges. */
export function sanitizeMetrics(raw) {
  if (!isPlainObject(raw)) return null;

  const bounded = (value, min, max) =>
    Number.isFinite(value) ? clamp(value, min, max) : undefined;

  return {
    width: bounded(raw.width, 1, 20000),
    height: bounded(raw.height, 1, 20000),
    sharpness: bounded(raw.sharpness, 0, 5000),
    darkFrac: bounded(raw.darkFrac, 0, 1),
    brightFrac: bounded(raw.brightFrac, 0, 1),
    contrast: bounded(raw.contrast, 0, 128),
  };
}
