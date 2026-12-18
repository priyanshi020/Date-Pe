export const MAX_PHOTOS = 3;
export const MAX_FILE_MB = 15;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Size (px, longest side) of the copy the browser measures for sharpness and light. */
export const METRICS_IMAGE_SIDE = 512;
/** Size (px, longest side) and quality of the JPEG sent to the AI. */
export const UPLOAD_IMAGE_SIDE = 1024;
export const UPLOAD_JPEG_QUALITY = 0.85;

export const LOADING_STEPS = [
  'Checking sharpness, light and size',
  'Looking at face, eyes and framing',
  'Scoring and writing your report',
];
export const LOADING_STEP_MS = 1600;

/** Verdicts the server can return. */
export const VERDICT = { GREAT: 'great', GOOD: 'good', WEAK: 'weak', AVOID: 'avoid' };
