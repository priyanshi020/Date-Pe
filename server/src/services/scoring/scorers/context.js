const CONTEXT = { clear: 1, some: 0.8, none: 0.55 };

export function scoreContext(metrics, obs) {
  if (!obs) return { s: null };

  const score = CONTEXT[obs.shows_context];
  if (score === undefined) return { s: null };

  if (score >= 0.8) {
    return {
      s: score,
      finding: 'Gives a hint of your life or interests (place, activity or pet).',
    };
  }
  return {
    s: score,
    finding:
      'Nothing in the photo hints at your interests. This is minor, so it only has a small weight.',
    tip: 'If you have room for it, shoot somewhere that says something about you: a hobby, a trip, a pet. Optional for the first photo.',
  };
}
