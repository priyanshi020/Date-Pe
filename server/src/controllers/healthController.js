import { visionInfo } from '../services/vision/index.js';

/** GET /api/health  ->  { ai, provider, model } */
export function healthController(req, res) {
  res.json(visionInfo());
}
