import { clamp } from '../../../utils/math.js';

const EYES = { visible: 1, sunglasses: 0.15, hidden_other: 0.3, closed: 0.3 };
const EXPRESSION = { warm_smile: 1, neutral: 0.7, serious: 0.55, unclear: 0.5 };
const EYE_CONTACT = { direct: 1, off_camera: 0.85, looking_away: 0.7 };

function describe(obs) {
  const parts = [];

  if (obs.eyes === 'sunglasses') parts.push('eyes hidden by sunglasses');
  else if (obs.eyes === 'hidden_other') parts.push('eyes hidden');
  else if (obs.eyes === 'closed') parts.push('eyes closed');

  if (obs.expression === 'warm_smile') parts.push('warm, natural expression');
  else if (obs.expression === 'serious') parts.push('serious expression');
  else if (obs.expression === 'neutral') parts.push('neutral expression');

  if (obs.eye_contact === 'direct') parts.push('looking at the camera');
  else if (obs.eye_contact === 'off_camera')
    parts.push('looking off camera (fine if it feels candid)');
  else if (obs.eye_contact === 'looking_away') parts.push('looking away');

  return parts;
}

function tipsFor(obs) {
  const tips = [];
  if (obs.eyes === 'sunglasses') {
    tips.push('Take the sunglasses off for this one. People trust what they can see in your eyes.');
  }
  if (obs.eyes === 'closed') tips.push('Pick a frame where your eyes are open.');
  if (obs.expression === 'serious' || obs.expression === 'neutral') {
    tips.push(
      'Try a relaxed, natural smile. Think of something funny rather than saying "cheese".',
    );
  }
  if (obs.eye_contact === 'looking_away') {
    tips.push('Look at the lens (or just above it) for at least your first photo.');
  }
  return tips;
}

export function scoreEyes(metrics, obs) {
  if (!obs) return { s: null };

  if (obs.face_visible === 'none') {
    return {
      s: 0,
      finding: 'Eyes and expression cannot be seen.',
      tip: 'Show your face and eyes.',
    };
  }

  const eyes = EYES[obs.eyes] ?? 0.6;
  const expression = EXPRESSION[obs.expression] ?? 0.6;
  const contact = EYE_CONTACT[obs.eye_contact] ?? 0.8;

  // Eyes carry the most weight. Expression and eye contact refine the result.
  const score = clamp(eyes * (0.45 + 0.35 * expression + 0.2 * contact));
  const parts = describe(obs);

  if (score >= 0.8) {
    return {
      s: score,
      finding: `Eyes are visible and the expression feels approachable: ${parts.join(', ')}.`,
    };
  }
  return {
    s: score,
    finding: `Eyes and expression: ${parts.join(', ') || 'not very expressive'}.`,
    tip: tipsFor(obs).join(' ') || 'A relaxed smile with eyes on the camera usually works best.',
  };
}
