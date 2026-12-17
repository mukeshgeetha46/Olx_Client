import { useEffect, useState } from 'react';
import { apiErrorMessage } from '../api/http.js';
import { useToast } from './useToast.js';

export function useMarketplaceQuery(load, key = '', revision = 0) {
  const [result, setResult] = useState(null);
  const showToast = useToast();

  useEffect(() => {
    if (!load) {
      setResult(null);
      return;
    }
    const request = new AbortController();
    load(key, request.signal).then((data) => {
      if (!request.signal.aborted) setResult({ key, revision, data });
    }).catch((error) => {
      if (request.signal.aborted) return;
      const message = apiErrorMessage(error);
      setResult({ key, revision, error: message });
      showToast({ kind: 'error', message });
    });
    return () => request.abort();
  }, [key, load, revision, showToast]);

  return load && result?.key === key && result.revision === revision ? { ...result, loading: false } : { loading: true };
}
