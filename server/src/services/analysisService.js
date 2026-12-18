import { analyze, sanitizeMetrics, sanitizeObservations } from './scoring/index.js';
import { getRawObservations, isVisionEnabled, parseImageDataUrl } from './vision/index.js';

/**
 * Full pipeline for one photo:
 *   browser metrics + AI observations -> sanitise both -> deterministic scoring.
 *
 * If the AI is missing or fails, we still return a quality-only result plus a warning,
 * so the user always gets an answer.
 */
export async function analyzePhoto({ image, metrics }) {
  parseImageDataUrl(image); // reject a bad upload early with a clear 400

  const cleanMetrics = sanitizeMetrics(metrics);
  let observations = null;
  let warning = null;

  if (!isVisionEnabled()) {
    warning = 'No GEMINI_API_KEY set on the server. Showing quality-only result.';
  } else {
    try {
      observations = sanitizeObservations(await getRawObservations(image));
      if (!observations) warning = 'AI returned no usable result. Showing quality-only result.';
    } catch (error) {
      warning = `AI vision check failed (${error.message}). Showing quality-only result.`;
    }
  }

  return { ...analyze(cleanMetrics, observations), warning };
}
