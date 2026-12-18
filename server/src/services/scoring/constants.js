/**
 * Every tunable number and label of the scoring engine lives here.
 * Change a weight, cap, threshold or the curve in this one file.
 */

/** Weights add up to 100, so total points / 10 = the score out of 10. */
export const WEIGHTS = {
  face: 20, // face visible, whole, sensible size
  eyes: 15, // eyes visible, eye contact, expression
  composition: 15, // aspect ratio, framing, pose
  sharpness: 10,
  lighting: 10,
  background: 10,
  authenticity: 10,
  resolution: 5,
  context: 5, // hint of personality (hobby, place, pet)
};

export const LABELS = {
  face: 'Face visibility',
  eyes: 'Eyes & expression',
  composition: 'Framing & pose',
  sharpness: 'Sharpness',
  lighting: 'Lighting',
  background: 'Background',
  authenticity: 'Authenticity',
  resolution: 'Resolution',
  context: 'Personality & context',
};

/**
 * Mild curve: score = 10 * fraction ^ GAMMA.
 * Stops a photo that is "okay at everything" from reaching 7-8. Set to 1 to switch it off.
 */
export const GAMMA = 1.35;

/** Minimum score for each verdict. Anything below `weak` is "avoid". */
export const VERDICT_THRESHOLDS = { great: 7.5, good: 6, weak: 4 };

/** Score ceiling used when the AI vision check was not available. */
export const NO_AI_CAP = 7;

/** Score ceiling when a safety flag is raised. */
export const SAFETY_CAP = 2;

/** The only values the AI is allowed to answer with. Anything else is thrown away. */
export const ENUMS = {
  face_visible: ['full', 'partial', 'none'],
  eyes: ['visible', 'sunglasses', 'hidden_other', 'closed'],
  eye_contact: ['direct', 'off_camera', 'looking_away'],
  expression: ['warm_smile', 'neutral', 'serious', 'unclear'],
  face_covered: ['none', 'hat_shadow', 'hands', 'mask', 'effect'],
  framing: ['close_up', 'head_shoulders', 'half_body', 'full_body', 'distant'],
  pose: ['face_on', 'three_quarter', 'profile', 'looking_down', 'from_behind'],
  background: ['clean', 'neutral_ok', 'busy', 'distracting'],
  lighting: ['even', 'soft_flat', 'harsh_shadows', 'backlit', 'too_dark', 'overexposed'],
  sharpness: ['sharp', 'soft', 'blurry'],
  filters: ['none', 'light', 'heavy'],
  shows_context: ['none', 'some', 'clear'],
};

/** How many points of the 0..1 authenticity score each concern removes. */
export const AUTH_PENALTY = {
  screenshot_or_ui: 0.6,
  watermark_or_text: 0.4,
  stock_photo_look: 0.5,
  ai_generated_look: 0.6,
  heavy_beauty_filter: 0.4,
  collage: 0.5,
  scanned_or_printed: 0.3,
};

export const AUTH_TEXT = {
  screenshot_or_ui: 'looks like a screenshot',
  watermark_or_text: 'has a watermark or text on it',
  stock_photo_look: 'looks like a stock or professional model photo',
  ai_generated_look: 'looks AI-generated',
  heavy_beauty_filter: 'has a heavy beauty filter',
  collage: 'is a collage',
  scanned_or_printed: 'looks scanned or printed',
};

/** Authenticity concerns serious enough to cap the score, not just reduce it. */
export const AUTH_CAPPING_CONCERNS = [
  'screenshot_or_ui',
  'stock_photo_look',
  'ai_generated_look',
  'collage',
];

export const MOD_TEXT = {
  nudity_or_sexual: 'sexual or nude content',
  violence_weapons: 'weapons or violence',
  drugs: 'drugs or drug use',
  hate_symbols: 'hateful symbols',
  minor_possible: 'a person who may be a minor',
  contact_info_or_text: 'contact details or text overlaid on the photo',
};

export const FAIRNESS_NOTE =
  'We rate photo quality and presentation only. The AI is never asked about looks, attractiveness, ' +
  'age, gender, ethnicity or skin tone, and no face recognition is used. Lighting is measured over ' +
  'the whole image, not on the skin, so darker skin tones are not penalised. Rule caps (sunglasses, ' +
  'group photo) apply to everyone equally.';
