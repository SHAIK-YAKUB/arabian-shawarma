import { createContext, useContext, useState } from 'react';
import apiClient, { extractApiError } from '../services/apiClient';

const OwnerAuthContext = createContext(null);
const OWNER_TOKEN_KEY = 'as_owner_token';
const OWNER_SESSION_KEY = 'as_owner_session';

/**
 * Dedicated Owner / Admin JWT authentication context.
 * Strictly separated from guest customer browsing and checkout.
 */
export function OwnerAuthProvider({ children }) {
  const [ownerSession, setOwnerSession] = useState(() => {
    try {
      const token = localStorage.getItem(OWNER_TOKEN_KEY);
      const saved = sessionStorage.getItem(OWNER_SESSION_KEY);
      if (!token || !saved) return null;
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  const loginOwner = async ({ username, password }) => {
    try {
      const response = await apiClient.post('/admin/auth/login', {
        username: username.trim(),
        password,
      });
      const { token, username: resolvedUser, role } = response.data;
      localStorage.setItem(OWNER_TOKEN_KEY, token);
      const session = {
        username: resolvedUser || username.trim(),
        role: role || 'ROLE_ADMIN',
      };
      sessionStorage.setItem(OWNER_SESSION_KEY, JSON.stringify(session));
      setOwnerSession(session);
      return session;
    } catch (error) {
      const parsed = extractApiError(error);
      throw new Error(parsed.message);
    }
  };

  const logoutOwner = () => {
    localStorage.removeItem(OWNER_TOKEN_KEY);
    sessionStorage.removeItem(OWNER_SESSION_KEY);
    setOwnerSession(null);
  };

  return (
    <OwnerAuthContext.Provider
      value={{
        ownerSession,
        isOwnerAuthenticated: Boolean(ownerSession),
        loginOwner,
        logoutOwner,
      }}
    >
      {children}
    </OwnerAuthContext.Provider>
  );
}

export function useOwnerAuth() {
  const ctx = useContext(OwnerAuthContext);
  if (!ctx) {
    throw new Error('useOwnerAuth must be used within OwnerAuthProvider');
  }
  return ctx;
}
