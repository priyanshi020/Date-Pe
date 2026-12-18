import { AUTH_CAPPING_CONCERNS, AUTH_TEXT, MOD_TEXT, NO_AI_CAP, SAFETY_CAP } from './constants.js';

const findFactor = (factors, key) => factors.find((factor) => factor.key === key);

/**
 * Hard rules. They override the weighted sum because some problems
 * (no face, sunglasses, a blurry photo) cannot be averaged away.
 *
 * @returns {{ caps: Array<{cap: number, reason: string}>, flags: string[] }}
 */
export function collectCaps({ metrics, observations, factors }) {
  const caps = [];
  const flags = [];
  const addCap = (cap, reason) => caps.push({ cap, reason });

  if (observations) {
    if (observations.face_visible === 'none') {
      addCap(3, 'No clear face visible. Rated 3 at most.');
    } else if (observations.face_visible === 'partial') {
      addCap(4.5, 'Face only partly visible. Rated 4.5 at most.');
    }

    if (observations.eyes === 'sunglasses') {
      addCap(5, 'Sunglasses hide your eyes. Rated 5 at most.');
    }
    if (observations.face_covered === 'mask') {
      addCap(4, 'Face is covered by a mask. Rated 4 at most.');
    }
    if (observations.people_count >= 2) {
      addCap(
        5.5,
        'Group photo. Rated 5.5 at most as a main profile photo, because people cannot tell which one is you.',
      );
    }

    for (const concern of observations.authenticity_concerns ?? []) {
      if (AUTH_CAPPING_CONCERNS.includes(concern)) {
        addCap(5, `Photo ${AUTH_TEXT[concern]}. Rated 5 at most.`);
      }
    }

    for (const flag of observations.moderation ?? []) {
      if (MOD_TEXT[flag]) flags.push(flag);
    }
  }

  if (metrics?.width && Math.min(metrics.width, metrics.height) < 320) {
    addCap(4.5, 'Image is very small (under 320px). Rated 4.5 at most.');
  }

  const sharpness = findFactor(factors, 'sharpness');
  if (sharpness.assessed && sharpness.score < 0.3) {
    addCap(4, 'Photo is blurry. Rated 4 at most, however good the rest is.');
  }

  const lighting = findFactor(factors, 'lighting');
  if (lighting.assessed && lighting.score < 0.3) {
    addCap(5, 'Lighting is very poor. Rated 5 at most.');
  }

  if (!observations) {
    addCap(
      NO_AI_CAP,
      `Only photo quality was checked (no AI vision), so the score is limited to ${NO_AI_CAP} at most.`,
    );
  }

  if (flags.length) {
    addCap(SAFETY_CAP, `Safety flag: ${flags.map((flag) => MOD_TEXT[flag]).join(', ')}.`);
  }

  return { caps, flags };
}

/** The strictest cap is the one that decides the score. */
export const findBindingCap = (caps) =>
  caps.length ? caps.reduce((lowest, next) => (lowest.cap <= next.cap ? lowest : next)) : null;
