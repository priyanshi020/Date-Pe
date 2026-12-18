import { clamp, lerp } from '../../../utils/math.js';

const AI_SHARPNESS = { sharp: 1, soft: 0.55, blurry: 0.15 };

/** If the pixel test and the AI disagree by more than this, trust the lower one. */
const DISAGREEMENT_LIMIT = 0.4;

/**
 * Turn the Laplacian variance (measured in the browser on a 512px copy) into 0..1.
 * Low variance = few edges = blurry.
 */
function scoreFromPixels(variance) {
  if (variance < 20) return lerp(variance, 0, 20, 0, 0.1);
  if (variance < 60) return lerp(variance, 20, 60, 0.1, 0.5);
  if (variance < 140) return lerp(variance, 60, 140, 0.5, 0.9);
  return lerp(variance, 140, 260, 0.9, 1);
}

export function scoreSharpness(metrics, observations) {
  const hasPixels = metrics && typeof metrics.sharpness === 'number';
  const local = hasPixels ? clamp(scoreFromPixels(metrics.sharpness)) : null;
  const ai = observations?.sharpness in AI_SHARPNESS ? AI_SHARPNESS[observations.sharpness] : null;

  let score;
  let note = '';
  if (local !== null && ai !== null) {
    // A blurry face matters even if the wall behind is crisp, and a high pixel score
    // can come from noise or grain. So when the two disagree, the worse one wins.
    const disagree = Math.abs(local - ai) > DISAGREEMENT_LIMIT;
    score = disagree ? Math.min(local, ai) : (local + ai) / 2;
    if (disagree) note = ' (pixel test and visual check disagreed, so we used the lower one)';
  } else {
    score = local ?? ai;
  }

  if (score === null) return { s: null };

  if (score >= 0.8) {
    return { s: score, finding: `Crisp and clear. Details on the face are easy to see.${note}` };
  }
  if (score >= 0.5) {
    return {
      s: score,
      finding: `Slightly soft. It is readable but not crisp.${note}`,
      tip: 'Tap to focus on your face before shooting, hold the phone steady (or lean on something), and clean the lens.',
    };
  }
  return {
    s: score,
    finding: `Blurry. The face is not sharp enough to make a good first impression.${note}`,
    tip: 'Retake it: tap your face to focus, use better light so the phone can use a faster shutter, and hold still.',
  };
}
