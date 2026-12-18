import { useCallback, useState } from 'react';
import { analyzePhoto } from '../api/client';
import { computeMetrics, loadImage, toUploadJpeg } from '../utils/imageMetrics';

export const STATUS = { IDLE: 'idle', LOADING: 'loading', DONE: 'done' };

async function analyzeOne(photo) {
  const image = await loadImage(photo.url);
  const metrics = computeMetrics(image);
  const report = await analyzePhoto({ image: toUploadJpeg(image), metrics });
  return { id: photo.id, name: photo.name, url: photo.url, report };
}

/**
 * Runs the analysis for the chosen photos and keeps the results.
 * Photos are sent one at a time because free AI tiers rate-limit parallel requests.
 */
export function useAnalyzer() {
  const [status, setStatus] = useState(STATUS.IDLE);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const run = useCallback(async (photos) => {
    setStatus(STATUS.LOADING);
    setError(null);

    try {
      const analysed = [];
      for (const photo of photos) analysed.push(await analyzeOne(photo));
      setResults(analysed);
      setStatus(STATUS.DONE);
    } catch (err) {
      setError(err.message);
      setStatus(STATUS.IDLE);
    }
  }, []);

  const reset = useCallback(() => {
    setStatus(STATUS.IDLE);
    setResults([]);
    setError(null);
  }, []);

  return { status, results, error, run, reset };
}
