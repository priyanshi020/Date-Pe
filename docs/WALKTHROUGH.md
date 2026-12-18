# Code walkthrough (for the call)

## One-line summary

Browser measures pixels -> server asks an AI model for _observations only_ -> our own rules turn observations into a score, verdict and advice -> browser shows it.

## The flow, step by step

1. **Upload** (`client/src/hooks/usePhotoSelection.js`): checks type (JPG/PNG/WebP), size (15 MB), max 3 photos.
2. **Local metrics** (`client/src/utils/imageMetrics.js`, `computeMetrics`): draw the image on a canvas (max 512px) and compute:
   - `sharpness` = variance of the Laplacian (classic blur test; low = blurry). Done on 512px so big and small photos compare fairly.
   - `darkFrac` / `brightFrac` = share of pixels nearly black / nearly white (under/over exposure).
   - `contrast` = standard deviation of brightness (flat/washed-out check).
   - width/height of the original (resolution, aspect ratio).
3. **Send to server** (`client/src/hooks/useAnalyzer.js` + `client/src/api/client.js`): POST `/api/analyze` with a 1024px JPEG + the metrics. Photos go one at a time (free AI tier rate-limits parallel calls).
4. **Server** (`server/src/`: routes -> controller -> `services/analysisService.js` -> `services/vision/`):
   - Calls Gemini (or Claude if only `ANTHROPIC_API_KEY` is set) with a fixed JSON schema. Retries on 429/500/503.
   - The schema only has enums and flags (face_visible, eyes, expression, background, lighting, filters, authenticity_concerns, moderation...). **There is no score field and no field for looks, age, gender or skin tone.** The model cannot output them.
   - `scoring/sanitize.js` throws away any value not in the allowed lists and fixes contradictions (e.g. "no face" means ignore eye/expression fields).
   - If the AI fails or there is no key, it still returns a quality-only result with a warning.
5. **Scoring** (`server/src/services/scoring/analyze.js`): pure functions, no network. Described below.
6. **Render** (React components in `client/src/components/`): verdict card with score ring, "Why X/10", breakdown bars (click to expand), improvement steps, fairness note, ranking for 2-3 photos, Markdown download.

## Scoring (the part they will ask about)

Nine factors, weights sum to 100. Each factor gives 0..1, times its weight.

| Factor              | Weight | What it looks at                                                 |
| ------------------- | ------ | ---------------------------------------------------------------- |
| Face visibility     | 20     | face present/whole, face size in frame, covered, group           |
| Eyes & expression   | 15     | eyes visible, smile, eye contact                                 |
| Framing & pose      | 15     | aspect ratio (4:5 best), head-shoulders/half-body, facing camera |
| Sharpness           | 10     | Laplacian variance + AI check                                    |
| Lighting            | 10     | histogram clipping/contrast + AI check                           |
| Background          | 10     | clean vs busy/distracting                                        |
| Authenticity        | 10     | screenshot, watermark, stock/AI look, heavy filter, collage      |
| Resolution          | 5      | short side >= 1080 is full marks                                 |
| Personality/context | 5      | hobby, place or pet visible (small weight, optional)             |

Why these weights: face and eyes are the first thing people judge, so they get 35 of 100 together. Technical quality (sharpness, light, resolution) is 25. Background and authenticity are 10 each. Personality is only 5 because it is nice to have, not required.

**Formula:** `fraction = points / 100`, then `score = 10 * fraction^1.35`. The curve (`GAMMA`) stops a photo that is "okay at everything" from getting 7-8. Change `GAMMA` to 1 to remove it.

**Caps** (`addCap`, hard rules that override the sum, because some problems cannot be averaged away):
no face 3 · partial face 4.5 · mask 4 · sunglasses 5 · group photo 5.5 · screenshot/stock/AI-look/collage 5 · blurry 4 · very poor light 5 · under 320px 4.5 · no AI available 7 · safety flag 2.
The final score is `min(weighted score, lowest cap)`.

**Verdict** (in `analyze`): safety flag = do not use; >= 7.5 great; >= 6 suitable with small fixes; >= 4 usable but weak; below 4 not recommended.

**Improvement plan:** factors with a tip and >= 0.8 lost points, biggest loss first, top 4. Each step's gain is how much the curved score rises if that factor recovers 85% of lost points. If a cap is binding, the missing points go to the step that fixes the capped problem, so the gains add up to the projected score.

## How AI output is checked, corrected, combined (they asked for this)

- **Constrained:** fixed schema, no free text from the model that reaches the score.
- **Sanitised:** unknown values dropped, contradictions repaired (`sanitizeObservations`).
- **Cross-checked:** for sharpness and lighting we have two opinions (pixels and AI). If they differ by more than 0.4 we use the lower one; otherwise average. A blurry face should not be hidden by a crisp wall.
- **Our rules decide:** all numbers, caps, wording and verdicts are in `services/scoring/`. The same input always gives the same score.
- **Fails safe:** AI down means quality-only mode, labelled "Partial check", score capped at 7.

## Fairness (what to say)

- Model is never asked about looks, attractiveness, age, gender, ethnicity or skin tone, and the schema has no place for them. The system prompt forbids them too.
- Lighting is measured over the whole image histogram, not on the face or skin, so darker skin tones are not penalised. The AI is told to judge exposure and shadows, not skin colour.
- No face recognition anywhere. We only ask "is a face visible", never "who".
- Background is judged on clutter only, not on place, home or wealth.
- Caps (sunglasses, group photo) apply to everyone the same way.
- Known limits: the AI can still be wrong or biased in its observations, and we cannot judge how recent a photo is. The report says both. The "possible minor" safety flag is the one place age matters, and it only blocks the photo, it does not score it.

## Files

- `server/src/services/scoring/constants.js` - weights, GAMMA, verdict thresholds, enums. Start here.
- `server/src/services/scoring/scorers/` - one file per factor.
- `server/src/services/scoring/caps.js` - hard caps. `verdict.js`, `improvementPlan.js`, `analyze.js`.
- `server/src/services/vision/` - Gemini/Claude calls, schema, prompts, retries.
- `client/src/` - React app (hooks, components, utils).

## Likely "change one thing live" tasks (practise these without AI)

1. Change a weight: `WEIGHTS` in `scoring/constants.js` (keep the total at 100).
2. Change a cap: `addCap(5, 'Sunglasses...')` in `scoring/caps.js`.
3. Change a verdict threshold: `VERDICT_THRESHOLDS` in `constants.js`.
4. Remove the curve: `GAMMA = 1` in `constants.js`.
5. Allow more photos: `MAX_PHOTOS` in `client/src/constants.js`.
6. Change blur sensitivity: the numbers 20 / 60 / 140 in `scorers/sharpness.js`.
7. Add a factor: `WEIGHTS`, `LABELS`, a new file in `scorers/`, and `scorers/index.js`.
   After a change: `npm run dev` reloads both sides automatically. Run `npm test` to check nothing broke.

## Honest weak points (say them before they ask)

- Weights are reasoned choices from common dating-photo advice, not fitted to real match data.
- Face size and expression depend on the AI's estimate.
- Tested mostly on illustrated sample images; needs a wider test on real photos.
- Only a small set of automated tests (scoring rules and API), no UI tests.
