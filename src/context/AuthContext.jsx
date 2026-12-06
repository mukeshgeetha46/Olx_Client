import { createContext, startTransition, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { account } from '../api/account.js';
import { apiErrorMessage } from '../api/http.js';
import { useToast } from '../hooks/useToast.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const showToast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const request = new AbortController();
    account.me(request.signal).then((profile) => {
      if (!request.signal.aborted) setUser(profile);
    }).catch((error) => {
      if (request.signal.aborted || error.response?.status === 401) return;
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });

    return () => request.abort();
  }, [showToast]);

  async function authenticate(action, fields) {
    const profile = await account[action](fields);
    setUser(profile);
    return profile;
  }

  async function logout() {
    await account.logout();
    startTransition(() => {
      setUser(null);
      navigate('/login', { replace: true });
    });
  }

  async function updateProfile(fields) {
    try {
      const profile = await account.update(fields);
      setUser(profile);
      return profile;
    } catch (error) {
      if ([401, 403].includes(error.response?.status)) setUser(null);
      throw error;
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, authenticate, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
