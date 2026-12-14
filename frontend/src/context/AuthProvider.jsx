
import { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthContext } from './AuthContext';
import {
  loginRequest,
  loadSession,
  saveSession,
  clearSession,
  SESSION_KEY,
} from '../services/authApi';
import { UNAUTHORIZED_EVENT } from '../services/itemsApi';

const AuthProvider = ({ children }) => {
  // starea autentificarii
  const [session, setSession] = useState(loadSession);
  const [notice, setNotice] = useState('');

  // autentificam utilizatorul
  const login = useCallback(async (email, password) => {
    const newSession = await loginRequest(email, password);

    saveSession(newSession);
    setSession(newSession);
    setNotice('');
  }, []);

  // deconectam utilizatorul
  const logout = useCallback((message = '') => {
    clearSession();
    setSession(null);
    setNotice(message);
  }, []);

  // inchidem sesiunea la expirarea tokenului
  useEffect(() => {
    if (!session) return;

    const remaining = session.expiresAt - Date.now();

    const timer = setTimeout(() => {
      logout('Sesiunea a expirat. Autentifică-te din nou.');
    }, Math.max(remaining, 0));

    return () => clearTimeout(timer);
  }, [session, logout]);

  // tratam raspunsurile neautorizate
  useEffect(() => {
    const handleUnauthorized = () => {
      logout('Sesiunea nu mai este validă. Autentifică-te din nou.');
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [logout]);

  // sincronizam sesiunea intre filele browserului
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === SESSION_KEY || event.key === null) {
        setSession(loadSession());
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // pregatim datele disponibile in context
  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      notice,
      login,
      logout,
    }),
    [session, notice, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
