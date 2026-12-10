import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getDefaultCompany, getLoggedUser, getUserProfile, loginWithPassword, logoutUser } from '../api/auth';
import { setSandboxUser } from '../api/sandboxStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const email = await getLoggedUser();
      if (!email || email === 'Guest') {
        setSandboxUser('guest');
        setUser(null);
        setCompany(null);
        return null;
      }
      setSandboxUser(email);
      const [profile, defaultCompany] = await Promise.all([
        getUserProfile(email),
        getDefaultCompany(),
      ]);
      setUser(profile);
      setCompany(defaultCompany);
      return profile;
    } catch {
      setUser(null);
      setCompany(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setCompany(null);
    };
    window.addEventListener('akuren:unauthorized', onUnauthorized);
    return () => window.removeEventListener('akuren:unauthorized', onUnauthorized);
  }, []);

  const signIn = useCallback(
    async (email, password) => {
      await loginWithPassword(email, password);
      return await refreshSession();
    },
    [refreshSession]
  );

  const signOut = useCallback(async () => {
    await logoutUser();
    setSandboxUser('guest');
    setUser(null);
    setCompany(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        company,
        loading,
        isAuthenticated: Boolean(user),
        signIn,
        signOut,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
