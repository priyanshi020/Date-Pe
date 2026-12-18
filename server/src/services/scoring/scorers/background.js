const BACKGROUND = { clean: 1, neutral_ok: 0.85, busy: 0.5, distracting: 0.25 };

export function scoreBackground(metrics, obs) {
  if (!obs) return { s: null };

  const score = BACKGROUND[obs.background];
  if (score === undefined) return { s: null };

  if (score >= 0.8) {
    return {
      s: score,
      finding:
        obs.background === 'clean'
          ? 'Clean background keeps attention on you.'
          : 'Background is fine and does not compete with you.',
    };
  }
  return {
    s: score,
    finding:
      obs.background === 'busy'
        ? 'Background is busy and pulls attention away from you.'
        : 'Background is distracting or unflattering.',
    tip: 'Shoot against a simple wall, a park or a plain street. Remove clutter, and keep the background a few steps behind you so it blurs a little.',
  };
}
