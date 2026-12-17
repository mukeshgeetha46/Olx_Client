import { createContext, startTransition, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { account } from '../api/account.js';
import { api, apiErrorMessage } from '../api/http.js';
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

  useEffect(() => {
    if (!user) return;
    const interceptor = api.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401) setUser((current) => current === user ? null : current);
      return Promise.reject(error);
    });
    return () => api.interceptors.response.eject(interceptor);
  }, [user]);

  async function authenticate(action, fields) {
    const profile = await account[action](fields);
    setUser(profile);
    return profile;
  }

  function exitSession() {
    startTransition(() => {
      setUser(null);
      navigate('/login', { replace: true });
    });
  }

  async function logout() {
    await account.logout();
    exitSession();
  }

  async function logoutAll() {
    await account.logoutAll();
    exitSession();
  }

  async function changePassword(fields) {
    await account.changePassword(fields);
    exitSession();
  }

  async function saveNotifications(fields) {
    const saved = await account.saveNotifications(fields);
    setUser((current) => current ? { ...current, ...saved } : current);
  }

  async function deleteAccount(fields) {
    await account.remove(fields);
    try {
      localStorage.removeItem(`quicksell-cart:${user.id}`);
    } catch {
      // The account was removed even if browser storage is unavailable.
    }
    exitSession();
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
    <AuthContext.Provider value={{ user, loading, authenticate, logout, updateProfile, logoutAll, changePassword, saveNotifications, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}
