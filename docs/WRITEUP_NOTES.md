# Write-up notes (YOUR notes, not the write-up)

The brief says the write-up must be in your own words with no AI. So this file is only a list of true facts and a structure.
Do NOT paste it. Close this file and write each section yourself in simple English, 1-2 pages. Add your own experience:
what you tried, what broke, what you decided. Short and honest beats polished.

## 1. What I built (3-4 lines)

- Profile Photo Analyzer: 1 photo gives verdict, score /10, reasons, improvement steps. Bonus: 3 photos ranked.
- Stack: plain Node server (no packages), plain HTML/CSS/JS, Gemini vision model (Claude also supported).

## 2. How it works (architecture)

- Browser measures sharpness, light, size. Why in the browser: free, instant, and no photo needed for it.
- Server asks the AI for observations only (a fixed form). Why: so the AI cannot invent a score or comment on looks.
- My rules in scoring.js turn observations into the score. Why: same photo gives the same score, and I can explain every point.
- Missing AI = quality-only mode, labelled and capped at 7.

## 3. Scoring logic and weights

- 9 factors, weights out of 100 (table is in WALKTHROUGH.md).
- Why face + eyes are the biggest (35).
- Hard caps and one example (sunglasses max 5).
- The 1.35 curve: why I added it (an "okay at everything" photo scored too high in my tests: say what you saw).
- How improvement steps and the "5 to 8" projection are worked out.

## 4. Research that shaped it

Fill this with what YOU read or watched. Do a quick search first (10-15 min) on things like:

- what makes a good dating profile main photo (clear face, eyes visible, smile, good light, clean background)
- why sunglasses, group photos and heavy filters hurt a main photo
- common advice on photo shape and size on dating apps
  Write 3-5 points and which scoring rule each one led to. Say clearly that weights are your judgement, not from a study.

## 5. Fairness

- No looks/age/gender/skin tone in the AI form. No face recognition.
- Lighting measured on the whole image, not skin.
- Caps are the same for everyone.
- Limits you know about (AI can still be biased, cannot know if photo is recent).

## 6. How I used AI tools while building

Be specific and truthful. Things that really happened in this build you can describe in your own words:

- Planned the architecture and scoring factors first, then had the AI write the code.
- Tested with sample images and found problems: a blurry/dark photo still scored 7.8 (so I added caps), mid photos scored too high (so I added the curve), the improvement gains did not add up when a cap applied, 3 photos at once hit the free API rate limit, the Gemini model name was retired (404).
- Reviewed and fixed what the AI wrote instead of trusting it.
- Switched the AI provider (Claude to Gemini free tier) by changing only one function.
  Add your own: which prompts you used, what you changed by hand, what you would do differently.

## 7. What is missing / next steps

- Weights not tested against real match data.
- Needs testing on many real photos across different skin tones and lighting.
- No automated tests; no face-quality model of my own.
