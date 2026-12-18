import { useEffect, useState } from 'react';
import { fetchHealth } from '../api/client';

/**
 * Asks the server once whether the AI vision key is configured.
 * @returns {{ status: 'loading' | 'online' | 'offline', info: object | null }}
 */
export function useHealth() {
  const [state, setState] = useState({ status: 'loading', info: null });

  useEffect(() => {
    let cancelled = false;

    fetchHealth()
      .then((info) => !cancelled && setState({ status: 'online', info }))
      .catch(() => !cancelled && setState({ status: 'offline', info: null }));

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
