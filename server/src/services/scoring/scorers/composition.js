import { clamp } from '../../../utils/math.js';

/** How much each sub-score counts inside the composition factor. */
const PART_WEIGHT = { shape: 0.3, framing: 0.4, pose: 0.3 };

const FRAMING = { head_shoulders: 1, close_up: 0.95, half_body: 1, full_body: 0.75, distant: 0.35 };
const POSE = { face_on: 1, three_quarter: 1, profile: 0.6, looking_down: 0.5, from_behind: 0.1 };

/** Portrait 4:5 is best because dating apps show photos tall. */
function aspectRatioScore(ratio) {
  if (ratio >= 0.7 && ratio <= 0.85) return 1;
  if (ratio > 0.85 && ratio <= 1.05) return 0.9;
  if (ratio > 1.05 && ratio <= 1.8) return 0.7;
  if (ratio < 0.7 && ratio >= 0.5) return 0.75;
  return 0.3;
}

export function scoreComposition(metrics, obs) {
  const findings = [];
  const tips = [];
  let total = 0;
  let weightUsed = 0;

  const add = (value, weight) => {
    total += value * weight;
    weightUsed += weight;
  };

  if (metrics?.width) {
    const ratio = metrics.width / metrics.height;
    const shape = aspectRatioScore(ratio);
    add(shape, PART_WEIGHT.shape);

    if (shape < 0.8) {
      findings.push(ratio > 1.05 ? 'wide landscape crop' : 'unusual shape');
      tips.push(
        'Crop to a portrait shape (about 4:5). Dating apps show photos tall, and landscape shots get cut off.',
      );
    } else {
      findings.push('good shape for a phone screen');
    }
  }

  if (obs) {
    const framing = FRAMING[obs.framing];
    if (framing !== undefined) {
      add(framing, PART_WEIGHT.framing);
      if (framing < 0.8) {
        const isDistant = obs.framing === 'distant';
        findings.push(isDistant ? 'subject is far from the camera' : 'full-body framing');
        tips.push(
          isDistant
            ? 'Move closer. A head-and-shoulders or half-body shot works best for a first photo.'
            : 'Full-body shots are good as extra photos. Lead with head-and-shoulders or half-body.',
        );
      } else {
        findings.push('good framing');
      }
    }

    const pose = POSE[obs.pose];
    if (pose !== undefined) {
      add(pose, PART_WEIGHT.pose);
      if (pose < 0.8) {
        findings.push(`${obs.pose.replace('_', ' ')} pose`);
        tips.push(
          'Turn your body slightly and face the camera, or tilt your chin a little up. Avoid looking down at the lens from above.',
        );
      } else {
        findings.push('natural pose');
      }
    }
  }

  if (!weightUsed) return { s: null };

  const score = clamp(total / weightUsed);
  if (score >= 0.8) return { s: score, finding: `Good composition: ${findings.join(', ')}.` };
  return {
    s: score,
    finding: `Composition could improve: ${findings.join(', ')}.`,
    tip: tips.join(' '),
  };
}
