import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/services';
import { TOKEN_KEY } from '../constants';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true until we know whether a stored token is still valid (prevents a login-page flash on refresh)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  // true after an intentional logout, so the login screen doesn't offer to "return" to the old page
  const [loggedOut, setLoggedOut] = useState(false);
  // true when the server rejected a stored token (expired, revoked after a password change, account removed)
  const [sessionExpired, setSessionExpired] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // On first load, ask the server who the token belongs to. The server is the source of truth.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi
      .me()
      .then((d) => setUser(d.user))
      .catch((err) => {
        clearSession();
        // A 401 means the stored token is no longer valid; network errors just mean "log in again"
        if (err.response?.status === 401) setSessionExpired(true);
      })
      .finally(() => setLoading(false));
  }, [clearSession]);

  // Any API call that comes back 401 while we hold a token ends the session (see api/axios.js)
  useEffect(() => {
    const onExpired = () => {
      clearSession();
      setSessionExpired(true);
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [clearSession]);

  const logout = useCallback(() => {
    clearSession();
    setSessionExpired(false);
    setLoggedOut(true);
  }, [clearSession]);

  const startSession = useCallback((data) => {
    setLoggedOut(false);
    setSessionExpired(false);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login: async (creds) => startSession(await authApi.login(creds)),
      register: async (data) => startSession(await authApi.register(data)),
      logout,
      loggedOut,
      sessionExpired,
      isAdmin: user?.role === 'admin',
      updateUser: setUser,
      replaceSession: startSession,
    }),
    [user, loading, loggedOut, sessionExpired, startSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
