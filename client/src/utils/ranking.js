import { VERDICT } from '../constants';
import { formatScore } from './format';

/** Best photo first. Ties are broken by the score before caps were applied. */
export const rankResults = (results) =>
  [...results].sort(
    (a, b) => b.report.score - a.report.score || b.report.rawScore - a.report.rawScore,
  );

const factorName = (text) => text?.split(':')[0].toLowerCase();

/** One-line comparison for a row in the ranking list. */
export function describeRankedPhoto(result, position, ranked) {
  const { report } = result;
  const best = factorName(report.strengths[0]);
  const worst = factorName(report.weaknesses[0]);

  let text = best ? `Best at: ${best}.` : '';
  if (worst) text += ` Held back by: ${worst}.`;

  if (position > 0) {
    const leader = ranked[0].report;
    const biggestGap = leader.factors
      .map((factor, i) => ({
        label: factor.label,
        gap: (factor.points ?? 0) - (report.factors[i].points ?? 0),
      }))
      .sort((a, b) => b.gap - a.gap)[0];

    if (biggestGap && biggestGap.gap >= 1) {
      text += ` Behind #1 mostly on ${biggestGap.label.toLowerCase()}.`;
    }
  }

  return text.trim() || report.summary;
}

/** The "which one to lead with" paragraph. */
export function buildLeadAdvice(ranked) {
  const [first, second] = ranked;
  let advice = `Lead with photo 1 (${formatScore(first.report.score)}/10).`;

  if (second && first.report.score - second.report.score < 0.5) {
    advice +=
      ' The top two are very close, so either works as your first photo. Use the other as your second.';
  }
  if (ranked.some((result) => result.report.verdict === VERDICT.AVOID)) {
    advice += ' Skip any photo marked "not recommended" until you retake it.';
  }
  if (ranked.every((result) => result.report.score < 6)) {
    advice +=
      ' None of these is a strong first photo yet. Follow the improvement steps on the best one and retake it.';
  }
  return advice;
}
