# DatePe Profile Photo Analyzer

Upload 1-3 profile photos and get a verdict, a score out of 10, the reasons, and how to improve.
React (Vite) frontend + Node.js (Express) API.

## Run it

Needs Node 20+.

```powershell
npm install
copy server\.env.example server\.env   # then put your free Gemini key in server\.env
npm run dev
```

Open http://localhost:5173 (React) - the API runs on :3000 and Vite proxies `/api` to it.

Production: `npm run build` then `npm start` serves the built app and the API on http://localhost:3000.

Other scripts: `npm test`, `npm run lint`, `npm run format`.

Without a key it still runs in "quality-only" mode (sharpness, light, size, shape; score capped at 7).

## Folder structure

```
client/                      React + Vite
  src/
    api/client.js            fetch wrapper (health, analyze)
    hooks/                   useAnalyzer, usePhotoSelection, useHealth, useAnimateIn
    utils/                   imageMetrics (blur/light), ranking, reportMarkdown, format
    components/
      layout/ upload/ loading/ report/ ranking/ results/ common/
    styles/                  CSS split by feature
server/                      Node.js + Express
  src/
    config/env.js            env + provider selection
    routes/ controllers/     HTTP layer
    middleware/              asyncHandler, errorHandler
    services/
      analysisService.js     pipeline: sanitise -> AI -> score
      vision/                Gemini + Claude providers, schema, prompts, retry
      scoring/               the scoring engine
        constants.js         weights, GAMMA, thresholds, enums (tune here)
        scorers/             one file per factor
        caps.js verdict.js improvementPlan.js sanitize.js analyze.js
  tests/                     node:test unit + API tests

```

