import { scoreFace } from './face.js';
import { scoreEyes } from './eyes.js';
import { scoreComposition } from './composition.js';
import { scoreSharpness } from './sharpness.js';
import { scoreLighting } from './lighting.js';
import { scoreBackground } from './background.js';
import { scoreAuthenticity } from './authenticity.js';
import { scoreResolution } from './resolution.js';
import { scoreContext } from './context.js';

/**
 * One scorer per factor. Each is `(metrics, observations) => { s, finding?, tip? }`
 * where `s` is 0..1, or `null` when the factor could not be assessed.
 * Keys must match the keys of WEIGHTS and LABELS in constants.js.
 */
export const SCORERS = {
  face: scoreFace,
  eyes: scoreEyes,
  composition: scoreComposition,
  sharpness: scoreSharpness,
  lighting: scoreLighting,
  background: scoreBackground,
  authenticity: scoreAuthenticity,
  resolution: scoreResolution,
  context: scoreContext,
};
