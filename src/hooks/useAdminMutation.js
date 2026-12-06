import { useState } from 'react';
import { apiErrorMessage } from '../api/http.js';
import { useToast } from './useToast.js';

export function useAdminMutation() {
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(false);
  const showToast = useToast();

  async function run(action, message) {
    setPending(true);
    try {
      await action();
      setRevision((current) => current + 1);
      showToast({ kind: 'success', message });
      return true;
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
      return false;
    } finally {
      setPending(false);
    }
  }

  return { revision, pending, run };
}
