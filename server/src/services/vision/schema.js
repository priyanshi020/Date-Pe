import { AUTH_PENALTY, ENUMS, MOD_TEXT } from '../scoring/constants.js';

/**
 * The form the AI must fill in. It contains observations only (fixed enums and flags).
 * There is no score field, and no field in which the model could report looks, age,
 * gender, ethnicity or skin tone.
 */
export const OBSERVATION_SCHEMA = {
  type: 'object',
  required: [
    'people_count',
    'face_visible',
    'framing',
    'pose',
    'background',
    'lighting',
    'sharpness',
    'filters',
    'shows_context',
  ],
  properties: {
    people_count: { type: 'integer', description: 'Number of people clearly visible.' },
    face_visible: {
      type: 'string',
      enum: ENUMS.face_visible,
      description: "Is the main subject's face visible?",
    },
    face_height_pct: {
      type: 'number',
      description: 'Approx. height of the main face as % of image height (0-100).',
    },
    eyes: { type: 'string', enum: ENUMS.eyes },
    eye_contact: { type: 'string', enum: ENUMS.eye_contact },
    expression: {
      type: 'string',
      enum: ENUMS.expression,
      description: 'Only the visible expression, never judge attractiveness.',
    },
    face_covered: {
      type: 'string',
      enum: ENUMS.face_covered,
      description: 'effect = sticker/emoji/heavy filter overlay.',
    },
    framing: { type: 'string', enum: ENUMS.framing },
    pose: { type: 'string', enum: ENUMS.pose },
    background: {
      type: 'string',
      enum: ENUMS.background,
      description: 'Clutter / distraction only. Never judge a place, home, wealth or culture.',
    },
    lighting: {
      type: 'string',
      enum: ENUMS.lighting,
      description:
        'How the photo is lit overall, judged as exposure and shadow quality, not skin colour.',
    },
    sharpness: { type: 'string', enum: ENUMS.sharpness, description: 'Focus on the main subject.' },
    filters: { type: 'string', enum: ENUMS.filters },
    shows_context: {
      type: 'string',
      enum: ENUMS.shows_context,
      description: 'Does the photo hint at an activity, place or pet?',
    },
    authenticity_concerns: {
      type: 'array',
      items: { type: 'string', enum: Object.keys(AUTH_PENALTY) },
    },
    moderation: {
      type: 'array',
      items: { type: 'string', enum: Object.keys(MOD_TEXT) },
      description:
        'Only flag clear safety problems. minor_possible = the main person appears to be a child.',
    },
  },
};

export const TOOL_NAME = 'report_photo_observations';
export const TOOL_DESCRIPTION =
  'Report objective, visible photo-quality observations for a dating-app profile photo.';
