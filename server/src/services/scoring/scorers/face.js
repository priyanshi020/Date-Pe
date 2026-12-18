import { clamp } from '../../../utils/math.js';

/** Multiplier applied when part of the face is covered. */
const COVER_FACTOR = { none: 1, hat_shadow: 0.7, hands: 0.6, mask: 0.2, effect: 0.5 };

function tipForFace(obs) {
  if (obs.people_count >= 2) {
    return 'Use a solo photo as your first photo. Group shots confuse people about who you are. Keep them for later slots.';
  }
  if (obs.face_covered && obs.face_covered !== 'none') {
    return 'Keep your face uncovered: move hands, mask, hat brim or hair away so the whole face is visible.';
  }
  if (obs.face_visible === 'partial') {
    return 'Frame yourself so the whole face is in the picture and turned towards the camera.';
  }
  if (Number(obs.face_height_pct) < 20) {
    return 'Move closer or crop so your head and shoulders fill about a third to half of the frame.';
  }
  if (Number(obs.face_height_pct) > 75) {
    return 'Step back or crop a little wider so there is room around your head and shoulders.';
  }
  return 'Make your face the clear focus of the photo.';
}

export function scoreFace(metrics, obs) {
  if (!obs) return { s: null };

  if (obs.face_visible === 'none') {
    return {
      s: 0,
      finding: 'No clear face is visible.',
      tip: 'Use a photo where your face is clearly visible and fills a good part of the frame. Face-less photos are rarely the best main photo.',
    };
  }

  let score = obs.face_visible === 'partial' ? 0.35 : 1;
  const problems = [];
  if (obs.face_visible === 'partial') problems.push('face only partly visible');

  const height = Number(obs.face_height_pct);
  if (Number.isFinite(height) && obs.face_visible === 'full') {
    if (height < 12) {
      score *= 0.4;
      problems.push('face is tiny in the frame');
    } else if (height < 20) {
      score *= 0.7;
      problems.push('face is a bit small');
    } else if (height > 75) {
      score *= 0.75;
      problems.push('face is cropped very tight');
    }
  }

  const cover = COVER_FACTOR[obs.face_covered];
  if (cover !== undefined && cover < 1) {
    score *= cover;
    problems.push(`part of the face is covered (${obs.face_covered.replace('_', ' ')})`);
  }

  if (obs.people_count >= 2) {
    score *= 0.7;
    problems.push('more than one person in the photo');
  }

  score = clamp(score);
  if (score >= 0.85) {
    return {
      s: score,
      finding: 'Face is fully visible, well sized and easy to find in the frame.',
    };
  }
  return {
    s: score,
    finding: `Face visibility could be better: ${problems.join(', ')}.`,
    tip: tipForFace(obs),
  };
}
