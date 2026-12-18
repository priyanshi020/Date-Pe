import { round } from '../../utils/math.js';
import { fractionToScore } from './curve.js';

/** Fixing a factor is assumed to win back this share of its lost points. */
const RECOVERY_RATE = 0.85;
/** Only suggest a fix if the factor lost at least this many points. */
const MIN_LOST_POINTS = 0.8;
const MAX_STEPS = 4;

/** Step areas that, when fixed, would also lift the cap that is holding the score down. */
const CAP_FIXING_AREAS = /Face visibility|Eyes|Authenticity|Framing|Sharpness|Lighting|Resolution/;

/**
 * Which step fixes which cap. Order matters: the first pattern that matches the cap reason wins.
 */
const CAP_REASON_TO_AREA = [
  [/Sunglasses|mask/i, 'Eyes'],
  [/face|Group/i, 'Face'],
  [/stock|screenshot|AI-gen|collage|Photo looks/i, 'Authenticity'],
  [/blurry/i, 'Sharpness'],
  [/Lighting/i, 'Lighting'],
  [/small/i, 'Resolution'],
];

const areaForCap = (reason) =>
  CAP_REASON_TO_AREA.find(([pattern]) => pattern.test(reason))?.[1] ?? '';

/**
 * Build the "how to improve" list, biggest lost points first, plus a projected score.
 *
 * Each step's gain is how much the (curved) score rises if that factor recovers 85% of its
 * lost points. A cap only lifts when its own cause is fixed, so any leftover points are
 * credited to the step that fixes the capped problem. That way the gains always add up.
 */
export function buildImprovementPlan({
  factors,
  fraction,
  assessedWeight,
  rawScore,
  score,
  bindingCap,
  hasSafetyFlags,
}) {
  const fixable = factors
    .filter((factor) => factor.assessed && factor.tip && factor.lost >= MIN_LOST_POINTS)
    .sort((a, b) => b.lost - a.lost)
    .slice(0, MAX_STEPS);

  let recovered = 0;
  let previous = rawScore;
  const steps = fixable.map((factor, index) => {
    recovered += (factor.lost * RECOVERY_RATE) / (assessedWeight || 100);
    const next = fractionToScore(fraction + recovered);
    const gain = round(next - previous, 1);
    previous = next;
    return { order: index + 1, area: factor.label, action: factor.tip, gain };
  });

  if (hasSafetyFlags) return { steps, projected: null };

  let projected = previous;
  if (bindingCap) {
    const capIsFixed = steps.some((step) => CAP_FIXING_AREAS.test(step.area));
    if (!capIsFixed) projected = Math.min(projected, bindingCap.cap);
  }
  projected = Math.min(10, round(projected, 1));

  creditMissingGain(steps, projected - score, bindingCap);
  return { steps, projected };
}

function creditMissingGain(steps, targetGain, bindingCap) {
  if (!steps.length) return;

  const currentGain = steps.reduce((total, step) => total + step.gain, 0);
  const missing = round(targetGain - currentGain, 1);
  if (Math.abs(missing) < 0.1) return;

  const area = bindingCap ? areaForCap(bindingCap.reason) : '';
  const target = steps.find((step) => area && step.area.startsWith(area)) ?? steps[0];
  target.gain = round(target.gain + missing, 1);
}
