/** Keep `x` between `min` and `max`. */
export const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));

/** Map `x` from the range [x0, x1] onto [y0, y1], clamped at both ends. */
export const lerp = (x, x0, x1, y0, y1) => y0 + clamp((x - x0) / (x1 - x0)) * (y1 - y0);

/** Round to `decimals` places. */
export const round = (x, decimals = 1) => {
  const factor = 10 ** decimals;
  return Math.round(x * factor) / factor;
};

/** 7 -> "7", 7.25 -> "7.3". Used inside sentences. */
export const formatScore = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1));
