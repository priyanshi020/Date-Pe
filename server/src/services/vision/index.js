import { config } from '../../config/env.js';
import { HttpError } from '../../utils/HttpError.js';
import { observeWithClaude } from './claudeProvider.js';
import { observeWithGemini } from './geminiProvider.js';

const { provider, maxAttempts, retryDelayMs } = config.vision;

const PROVIDERS = { gemini: observeWithGemini, claude: observeWithClaude };

/** Free tiers rate-limit (429) or are briefly overloaded (500/503). Those are worth retrying. */
const RETRYABLE_STATUS = [429, 500, 503];

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/;

/** True when an AI provider has been configured with an API key. */
export const isVisionEnabled = () => provider !== null;

export const visionInfo = () => ({
  ai: isVisionEnabled(),
  provider,
  model: config.vision.model,
});

/** Split "data:image/jpeg;base64,AAAA" into its mime type and base64 data. */
export function parseImageDataUrl(dataUrl) {
  const match = DATA_URL.exec(dataUrl ?? '');
  if (!match) throw new HttpError(400, 'Send the photo as a JPEG, PNG or WebP data URL.');
  return { mimeType: match[1], data: match[2] };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Get the AI's raw observations for one image, retrying on temporary provider errors.
 * Only call this when `isVisionEnabled()` is true.
 */
export async function getRawObservations(dataUrl) {
  const image = parseImageDataUrl(dataUrl);
  const observe = PROVIDERS[provider];

  for (let attempt = 1; ; attempt++) {
    try {
      return await observe(image);
    } catch (error) {
      const canRetry = attempt < maxAttempts && RETRYABLE_STATUS.includes(error.status);
      if (!canRetry) throw error;
      await wait(retryDelayMs * attempt);
    }
  }
}
