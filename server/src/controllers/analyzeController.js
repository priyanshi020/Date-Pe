import { analyzePhoto } from '../services/analysisService.js';

/** POST /api/analyze  { image: "data:image/jpeg;base64,...", metrics: {...} } */
export async function analyzeController(req, res) {
  const { image, metrics } = req.body ?? {};
  const report = await analyzePhoto({ image, metrics });
  res.json(report);
}
