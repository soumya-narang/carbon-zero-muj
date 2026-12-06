'use client';

import { createContext, use, useCallback, useContext, useEffect, useState } from 'react';
import { browser } from 'react-dom';
import { apiFetch, ApiError } from './api';

// MVP: token + user kept in localStorage. Revisit (e.g. httpOnly cookie) before production.
const TOKEN_KEY = 'c0_token';
const USER_KEY = 'c0_user';

const AuthContext = createContext(null);

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // The whole app depends on the browser-stored session, so render only in the browser.
  // (Must sit inside a <Suspense> boundary; see app/layout.js.)
  use(browser('Session token is stored in localStorage.'));

  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readSavedUser);
  // `ready` = we know whether the saved token is still valid (or there was none).
  const [ready, setReady] = useState(() => !localStorage.getItem(TOKEN_KEY));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // On first load, confirm the saved token is still valid and refresh the user profile.
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (!savedToken) return;

    apiFetch('/auth/me', { token: savedToken })
      .then((data) => {
        setUser(data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      })
      .catch((err) => {
        // Only drop the session if the token was rejected, not if the backend is down.
        if (err instanceof ApiError && err.status === 401) logout();
      })
      .finally(() => setReady(true));
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const data = await apiFetch('/auth/login', { method: 'POST', body: { email, password } });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  // Authenticated fetch: adds the token and logs out on 401.
  const authFetch = useCallback(
    async (path, options = {}) => {
      try {
        return await apiFetch(path, { ...options, token });
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) logout();
        throw err;
      }
    },
    [token, logout]
  );

  return (
    <AuthContext.Provider value={{ token, user, ready, login, logout, authFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

// Role helpers. UI-only: the backend is what actually enforces access.
export const isAdmin = (user) => user?.role === 'ADMIN';
export const canEnterData = (user) => user?.role === 'ADMIN' || user?.role === 'DATA_OWNER';
