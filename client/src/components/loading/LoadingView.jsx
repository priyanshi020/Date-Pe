import { useEffect, useState } from 'react';
import { LOADING_STEPS, LOADING_STEP_MS } from '../../constants';

const stepState = (index, current) => {
  if (index < current) return 'done';
  return index === current ? 'active' : '';
};

export function LoadingView({ photoCount }) {
  const [current, setCurrent] = useState(0);

  // The steps are a progress hint, not real progress: advance on a timer and stop at the last one.
  useEffect(() => {
    const timer = setInterval(
      () => setCurrent((step) => Math.min(step + 1, LOADING_STEPS.length - 1)),
      LOADING_STEP_MS,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="loader">
      <div className="spinner" />
      <h2>{photoCount > 1 ? `Analyzing ${photoCount} photos…` : 'Analyzing your photo…'}</h2>
      <ul className="steps">
        {LOADING_STEPS.map((label, index) => (
          <li key={label} className={stepState(index, current)}>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
