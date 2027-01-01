import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { clearStoredTokens, getStoredTokens, setStoredTokens } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  const loadCurrentUser = useCallback(async () => {
    const { access } = getStoredTokens();
    if (!access) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me/');
      setUser(res.data);
    } catch {
      clearStoredTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
    const handleExpired = () => {
      setUser(null);
      setSessionExpiredNotice(true);
    };
    window.addEventListener('geaf:session-expired', handleExpired);
    return () => window.removeEventListener('geaf:session-expired', handleExpired);
  }, [loadCurrentUser]);

  const login = async ({ identifier, password, remember_me }) => {
    const res = await api.post(
      '/auth/login/',
      { identifier, password, remember_me },
      { skipAuth: true }
    );
    setStoredTokens({
      access: res.data.access,
      refresh: res.data.refresh,
      remember: Boolean(remember_me),
    });
    setSessionExpiredNotice(false);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    const { refresh } = getStoredTokens();
    try {
      await api.post('/auth/logout/', { refresh });
    } catch {
      // Proceed with local token cleanup even if token was already expired
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  };

  const hasPerm = useCallback(
    (code) => {
      if (!user) return false;
      if (user.is_super_admin) return true;
      return Array.isArray(user.permissions) && user.permissions.includes(code);
    },
    [user]
  );

  const hasAnyPerm = useCallback(
    (codes = []) => {
      if (!user) return false;
      if (user.is_super_admin) return true;
      return codes.some((c) => hasPerm(c));
    },
    [user, hasPerm]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isSuperAdmin: Boolean(user?.is_super_admin),
        sessionExpiredNotice,
        clearSessionNotice: () => setSessionExpiredNotice(false),
        login,
        logout,
        refreshUser: loadCurrentUser,
        hasPerm,
        hasAnyPerm,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
