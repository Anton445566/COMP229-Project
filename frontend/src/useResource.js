import { useEffect, useState } from 'react';
import { api } from './api.js';

export function useResource(path, token, onSessionExpired) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api(path, { token, signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(failure => {
      if (controller.signal.aborted) return;
      if (failure.status === 401) onSessionExpired();
      else setError(failure.message);
    });
    return () => controller.abort();
  }, [path, token, onSessionExpired, attempt]);

  function retry() {
    setError('');
    setAttempt(previous => previous + 1);
  }

  return { data, setData, error, retry };
}
