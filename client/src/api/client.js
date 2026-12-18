/** Thin wrapper around fetch so components never deal with URLs or status codes. */

async function request(path, options) {
  const response = await fetch(`/api${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || 'Analysis failed. Please try again.');
  }
  return response.json();
}

/** { ai: boolean, provider: string | null, model: string | null } */
export const fetchHealth = () => request('/health');

/**
 * Send one photo (as a JPEG data URL) and the numbers measured in the browser.
 * Resolves with the full report from the scoring engine.
 */
export const analyzePhoto = ({ image, metrics }) =>
  request('/analyze', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ image, metrics }),
  });
