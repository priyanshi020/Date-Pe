import { VERDICT } from '../constants';

/** 7 -> "7", 7.25 -> "7.3" */
export const formatScore = (value) => (Number.isInteger(value) ? String(value) : value.toFixed(1));

/** CSS colour for a 0..1 factor score. */
export function factorColour(score) {
  if (score >= 0.8) return 'var(--good)';
  if (score >= 0.55) return 'var(--ok)';
  return 'var(--bad)';
}

/** CSS colour for a verdict. */
export function verdictColour(verdict) {
  if (verdict === VERDICT.AVOID) return 'var(--bad)';
  if (verdict === VERDICT.WEAK) return 'var(--ok)';
  return 'var(--good)';
}
