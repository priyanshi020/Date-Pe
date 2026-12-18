import { clamp } from '../../../utils/math.js';
import { AUTH_PENALTY, AUTH_TEXT } from '../constants.js';

export function scoreAuthenticity(metrics, obs) {
  if (!obs) return { s: null };

  const concerns = obs.authenticity_concerns ?? [];
  let score = 1;
  const problems = [];

  for (const concern of concerns) {
    if (AUTH_PENALTY[concern]) {
      score -= AUTH_PENALTY[concern];
      problems.push(AUTH_TEXT[concern]);
    }
  }

  // Do not punish the same beauty filter twice if the AI already listed it as a concern.
  if (obs.filters === 'heavy' && !concerns.includes('heavy_beauty_filter')) {
    score -= 0.4;
    problems.push('uses a heavy filter');
  } else if (obs.filters === 'light') {
    score -= 0.05;
  }

  score = clamp(score);
  if (score >= 0.85) return { s: score, finding: 'Looks like a real, natural photo.' };

  return {
    s: score,
    finding: `Authenticity: the photo ${problems.join(', ')}.`,
    tip: 'Use a recent, unfiltered, solo photo taken for real. Matches want to see who they will actually meet. (We can judge how natural a photo looks, but not how recent it is.)',
  };
}
