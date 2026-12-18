import { clamp } from '../../../utils/math.js';

const AI_LIGHTING = {
  even: 1,
  soft_flat: 0.8,
  harsh_shadows: 0.5,
  backlit: 0.35,
  too_dark: 0.2,
  overexposed: 0.3,
};

/**
 * Score the whole-image histogram. We never measure the face or skin brightness,
 * so skin tone cannot lower this score.
 */
function scoreFromHistogram({ darkFrac, brightFrac, contrast }) {
  let score = 1;
  let reason = '';

  if (darkFrac > 0.55) {
    score -= 0.6;
    reason = 'dark';
  } else if (darkFrac > 0.35) {
    score -= 0.3;
    reason = 'dark';
  }

  if (brightFrac > 0.35) {
    score -= 0.5;
    reason = 'bright';
  } else if (brightFrac > 0.2) {
    score -= 0.25;
    reason = 'bright';
  }

  if (contrast < 28) {
    score -= 0.2;
    reason = reason || 'flat';
  }

  return { score: clamp(score), reason };
}

/** Blend the pixel score and the AI score. A bad one pulls the result down harder. */
function combine(local, ai) {
  if (local === null) return ai;
  if (ai === null) return local;
  const eitherBad = ai < 0.5 || local < 0.5;
  return eitherBad ? Math.min(local, ai) * 0.6 + Math.max(local, ai) * 0.4 : (local + ai) / 2;
}

export function scoreLighting(metrics, observations) {
  const hasHistogram = metrics && typeof metrics.darkFrac === 'number';
  const histogram = hasHistogram ? scoreFromHistogram(metrics) : null;
  const ai = observations?.lighting in AI_LIGHTING ? AI_LIGHTING[observations.lighting] : null;

  const score = combine(histogram?.score ?? null, ai);
  if (score === null) return { s: null };

  const aiIssue = ['even', 'soft_flat'].includes(observations?.lighting)
    ? ''
    : (observations?.lighting?.replace('_', ' ') ?? '');
  const why = aiIssue || histogram?.reason || '';
  const suffix = why ? ` (${why})` : '';

  if (score >= 0.8) return { s: score, finding: 'Well lit and evenly exposed.' };
  if (score >= 0.5) {
    return {
      s: score,
      finding: `Lighting is okay but not ideal${suffix}.`,
      tip: 'Face a window or shoot outdoors in the shade or during golden hour. Light should come from in front of you, not behind.',
    };
  }
  return {
    s: score,
    finding: `Lighting hurts the photo${suffix}.`,
    tip: 'Retake in soft natural light with the light source in front of you. Avoid backlight, harsh midday sun and dim rooms.',
  };
}
