import { MOD_TEXT, VERDICT_THRESHOLDS } from './constants.js';

/**
 * Turn the final score (and any safety flags) into a verdict the UI can show.
 *
 * @returns {{ verdict: 'great'|'good'|'weak'|'avoid', verdictLabel: string, summary: string }}
 */
export function buildVerdict({ score, flags, aiUsed }) {
  let result;

  if (flags.length) {
    result = {
      verdict: 'avoid',
      verdictLabel: 'Do not use this photo',
      summary: `This photo may break dating-app rules or put you at risk: ${flags
        .map((flag) => MOD_TEXT[flag])
        .join(', ')}. Please choose a different one.`,
    };
  } else if (score >= VERDICT_THRESHOLDS.great) {
    result = {
      verdict: 'great',
      verdictLabel: 'Great choice, use this photo',
      summary:
        'This photo does what a profile photo needs to do: it shows you clearly and feels natural and inviting.',
    };
  } else if (score >= VERDICT_THRESHOLDS.good) {
    result = {
      verdict: 'good',
      verdictLabel: 'Suitable, with small fixes',
      summary: 'This photo is good enough to use and a few easy changes could lift it noticeably.',
    };
  } else if (score >= VERDICT_THRESHOLDS.weak) {
    result = {
      verdict: 'weak',
      verdictLabel: 'Usable, but better is possible',
      summary:
        'This photo can work as a later photo, but it is unlikely to be your best first impression. Try the fixes below or choose a stronger shot.',
    };
  } else {
    result = {
      verdict: 'avoid',
      verdictLabel: 'Not recommended as a profile photo',
      summary:
        'This photo has problems that will cost you matches. Retake it using the guidance below.',
    };
  }

  if (!aiUsed) {
    result.verdictLabel = `Partial check: ${result.verdictLabel}`;
    result.summary =
      'The AI vision check was not available, so only photo quality (sharpness, light, size and shape) was scored. ' +
      `Face, expression and background were not checked. ${result.summary}`;
  }

  return result;
}
