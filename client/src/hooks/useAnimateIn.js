import { useEffect, useState } from 'react';

/**
 * Returns false on the first paint and true right after it.
 * Use it to start a CSS transition (a bar growing, a ring filling) once the element is on screen.
 */
export function useAnimateIn() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  return ready;
}
