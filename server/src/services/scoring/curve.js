import { clamp } from '../../utils/math.js';
import { GAMMA } from './constants.js';

/** Turn the fraction of points earned (0..1) into a score out of 10, with the mild curve. */
export const fractionToScore = (fraction) => 10 * Math.pow(clamp(fraction), GAMMA);
