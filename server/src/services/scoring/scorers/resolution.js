import { lerp } from '../../../utils/math.js';

/** Score by the short side of the original image, in pixels. */
function scoreFromShortSide(short) {
  if (short >= 1080) return 1;
  if (short >= 720) return lerp(short, 720, 1080, 0.8, 1);
  if (short >= 480) return lerp(short, 480, 720, 0.5, 0.8);
  if (short >= 320) return lerp(short, 320, 480, 0.25, 0.5);
  return lerp(short, 100, 320, 0.05, 0.25);
}

export function scoreResolution(metrics) {
  if (!metrics?.width) return { s: null };

  const score = scoreFromShortSide(Math.min(metrics.width, metrics.height));
  const size = `${metrics.width}×${metrics.height}px`;

  if (score >= 0.8) return { s: score, finding: `${size}, plenty for a phone screen.` };
  return {
    s: score,
    finding: `${size}, low for a full-screen profile photo.`,
    tip: 'Upload the original from your camera roll, not a screenshot, a chat-app copy or a thumbnail. Aim for at least 1080px on the short side.',
  };
}
