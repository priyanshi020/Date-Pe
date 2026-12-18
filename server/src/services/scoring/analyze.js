import { round, formatScore } from '../../utils/math.js';
import { FAIRNESS_NOTE, LABELS, WEIGHTS } from './constants.js';
import { SCORERS } from './scorers/index.js';
import { collectCaps, findBindingCap } from './caps.js';
import { fractionToScore } from './curve.js';
import { buildVerdict } from './verdict.js';
import { buildImprovementPlan } from './improvementPlan.js';

/**
 * Run every scorer and turn each result into a row the UI can show.
 * Totals use the exact points, not the rounded ones shown in the rows.
 */
function scoreFactors(metrics, observations) {
  let earned = 0;
  let assessedWeight = 0;

  const factors = Object.keys(WEIGHTS).map((key) => {
    const weight = WEIGHTS[key];
    const base = { key, label: LABELS[key], weight };
    const result = SCORERS[key](metrics, observations);

    if (result.s === null) {
      return {
        ...base,
        assessed: false,
        finding: 'Not assessed (AI vision check was not available).',
      };
    }

    const points = result.s * weight;
    earned += points;
    assessedWeight += weight;

    return {
      ...base,
      assessed: true,
      score: round(result.s, 2),
      points: round(points, 1),
      lost: round(weight - points, 1),
      finding: result.finding,
      tip: result.tip ?? null,
    };
  });

  return { factors, earned, assessedWeight };
}

function buildExplanation({ score, rawScore, weaknesses, bindingCap }) {
  const lines = [];

  if (score >= 9) {
    lines.push(`It scores ${formatScore(score)}/10 because almost every factor is strong.`);
  } else {
    const causes = weaknesses.length
      ? weaknesses.map((weakness) => weakness.split(':')[0].toLowerCase()).join(', ')
      : 'small losses across several factors';
    lines.push(`It scores ${formatScore(score)}/10, not higher, mainly because of: ${causes}.`);
  }

  if (bindingCap && rawScore > bindingCap.cap) {
    lines.push(
      `Weighted factors alone gave ${formatScore(rawScore)}, but a rule capped it: ${bindingCap.reason}`,
    );
  }
  return lines;
}

/**
 * The scoring engine. Pure function: same input always gives the same output.
 *
 * @param {object|null} metrics      numbers measured in the browser (sharpness, light, size)
 * @param {object|null} observations sanitised AI observations, or null if the AI was unavailable
 */
export function analyze(metrics, observations) {
  const { factors, earned, assessedWeight } = scoreFactors(metrics, observations);
  const assessed = factors.filter((factor) => factor.assessed);

  const fraction = assessedWeight ? earned / assessedWeight : 0;
  const rawScore = fractionToScore(fraction);

  const { caps, flags } = collectCaps({ metrics, observations, factors });
  const bindingCap = findBindingCap(caps);
  const isCapped = bindingCap !== null && rawScore > bindingCap.cap;
  const score = round(isCapped ? bindingCap.cap : rawScore, 1);

  const aiUsed = Boolean(observations);
  const { verdict, verdictLabel, summary } = buildVerdict({ score, flags, aiUsed });

  const { steps, projected } = buildImprovementPlan({
    factors,
    fraction,
    assessedWeight,
    rawScore,
    score,
    bindingCap,
    hasSafetyFlags: flags.length > 0,
  });

  const strengths = assessed
    .filter((factor) => factor.score >= 0.85)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)
    .map((factor) => `${factor.label}: ${factor.finding}`);

  const weaknesses = assessed
    .filter((factor) => factor.score < 0.7)
    .sort((a, b) => b.lost - a.lost)
    .slice(0, 4)
    .map((factor) => `${factor.label}: ${factor.finding}`);

  return {
    score,
    rawScore: round(rawScore, 1),
    verdict,
    verdictLabel,
    summary,
    why: buildExplanation({ score, rawScore, weaknesses, bindingCap }),
    strengths,
    weaknesses,
    factors,
    steps,
    projected,
    flags,
    caps,
    cappedBy: isCapped ? bindingCap.reason : null,
    coverage: round(assessedWeight, 0),
    aiUsed,
    metrics: metrics ?? null,
    observations: observations ?? null,
    fairness: FAIRNESS_NOTE,
  };
}
