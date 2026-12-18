import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  analyze,
  sanitizeMetrics,
  sanitizeObservations,
  WEIGHTS,
} from '../src/services/scoring/index.js';

/** A sharp, well-lit, portrait photo of one smiling person. */
const goodMetrics = {
  width: 1200,
  height: 1500,
  sharpness: 300,
  darkFrac: 0.05,
  brightFrac: 0.02,
  contrast: 60,
};

const goodObservations = {
  people_count: 1,
  face_visible: 'full',
  face_height_pct: 40,
  eyes: 'visible',
  eye_contact: 'direct',
  expression: 'warm_smile',
  face_covered: 'none',
  framing: 'head_shoulders',
  pose: 'face_on',
  background: 'clean',
  lighting: 'even',
  sharpness: 'sharp',
  filters: 'none',
  shows_context: 'clear',
  authenticity_concerns: [],
  moderation: [],
};

const run = (overrides = {}, metrics = goodMetrics) =>
  analyze(metrics, { ...goodObservations, ...overrides });

describe('weights', () => {
  it('add up to 100 so points / 10 is the score', () => {
    const total = Object.values(WEIGHTS).reduce((sum, weight) => sum + weight, 0);
    assert.equal(total, 100);
  });
});

describe('analyze: normal photos', () => {
  it('gives a great photo a high score and the "great" verdict', () => {
    const report = run();
    assert.ok(report.score >= 7.5, `expected >= 7.5, got ${report.score}`);
    assert.equal(report.verdict, 'great');
    assert.equal(report.cappedBy, null);
  });

  it('is deterministic: same input, same output', () => {
    assert.deepEqual(run(), run());
  });

  it('returns a verdict, a score, reasons and improvement steps', () => {
    const report = run({ expression: 'serious', background: 'busy' });
    assert.equal(typeof report.verdict, 'string');
    assert.equal(typeof report.score, 'number');
    assert.ok(report.why.length > 0);
    assert.ok(report.steps.length > 0);
  });
});

describe('analyze: hard caps', () => {
  it('caps sunglasses at 5', () => {
    const report = run({ eyes: 'sunglasses' });
    assert.ok(report.score <= 5);
    assert.match(report.cappedBy, /Sunglasses/);
  });

  it('caps a missing face at 3', () => {
    const report = run({ face_visible: 'none' });
    assert.ok(report.score <= 3);
  });

  it('caps a group photo at 5.5', () => {
    assert.ok(run({ people_count: 3 }).score <= 5.5);
  });

  it('caps a stock-photo look at 5', () => {
    assert.ok(run({ authenticity_concerns: ['stock_photo_look'] }).score <= 5);
  });

  it('caps a blurry photo at 4', () => {
    const report = run({ sharpness: 'blurry' }, { ...goodMetrics, sharpness: 5 });
    assert.ok(report.score <= 4);
  });

  it('caps a very small image at 4.5', () => {
    const report = run({}, { ...goodMetrics, width: 200, height: 250 });
    assert.ok(report.score <= 4.5);
  });

  it('caps the score at 7 when the AI is unavailable and says so', () => {
    const report = analyze(goodMetrics, null);
    assert.ok(report.score <= 7);
    assert.equal(report.aiUsed, false);
    assert.match(report.verdictLabel, /^Partial check/);
  });
});

describe('analyze: safety flags', () => {
  it('marks the photo "avoid" and gives no projected score', () => {
    const report = run({ moderation: ['minor_possible'] });
    assert.equal(report.verdict, 'avoid');
    assert.ok(report.score <= 2);
    assert.equal(report.projected, null);
  });
});

describe('analyze: improvement plan', () => {
  it('step gains add up to the projected improvement', () => {
    const report = run({ eyes: 'sunglasses', background: 'busy', expression: 'serious' });
    const gains = report.steps.reduce((sum, step) => sum + step.gain, 0);
    assert.ok(report.projected > report.score);
    assert.ok(Math.abs(report.score + gains - report.projected) < 0.15);
  });

  it('lists the biggest problem first', () => {
    const report = run({ eyes: 'sunglasses', background: 'distracting' });
    assert.equal(report.steps[0].order, 1);
    assert.equal(report.steps[0].area, 'Eyes & expression');
  });
});

describe('sanitizeObservations', () => {
  it('drops values the AI was not allowed to use', () => {
    const clean = sanitizeObservations({ ...goodObservations, background: 'a luxury villa' });
    assert.equal(clean.background, undefined);
  });

  it('ignores unknown fields such as a score or attractiveness', () => {
    const clean = sanitizeObservations({ ...goodObservations, score: 10, attractive: true });
    assert.equal('score' in clean, false);
    assert.equal('attractive' in clean, false);
  });

  it('repairs contradictions: no face means no eye or expression answers', () => {
    const clean = sanitizeObservations({ ...goodObservations, face_visible: 'none' });
    assert.equal(clean.eyes, undefined);
    assert.equal(clean.expression, undefined);
  });

  it('filters unknown authenticity and moderation flags', () => {
    const clean = sanitizeObservations({
      ...goodObservations,
      authenticity_concerns: ['collage', 'made-up'],
      moderation: ['drugs', 'made-up'],
    });
    assert.deepEqual(clean.authenticity_concerns, ['collage']);
    assert.deepEqual(clean.moderation, ['drugs']);
  });

  it('returns null for unusable input', () => {
    assert.equal(sanitizeObservations(null), null);
    assert.equal(sanitizeObservations('nope'), null);
  });
});

describe('sanitizeMetrics', () => {
  it('clamps numbers to sane ranges and drops non-numbers', () => {
    const clean = sanitizeMetrics({ width: 99999, height: 'x', darkFrac: -1, contrast: 500 });
    assert.equal(clean.width, 20000);
    assert.equal(clean.height, undefined);
    assert.equal(clean.darkFrac, 0);
    assert.equal(clean.contrast, 128);
  });
});
