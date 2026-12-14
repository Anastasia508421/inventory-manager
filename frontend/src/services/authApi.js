
import axios from 'axios';
import { API_URL } from '../config';

export const SESSION_KEY = 'inventory.session';

// inregistram un utilizator nou
export const registerRequest = async (name, email, password) => {
  const response = await axios.post(`${API_URL}/api/auth/register`, {
    name,
    email,
    password,
  });

  return response.data.data;
};

// autentificam utilizatorul
export const loginRequest = async (email, password) => {
  const response = await axios.post(`${API_URL}/api/auth/login`, {
    email,
    password,
  });

  const { token, user } = response.data.data;

  // preluam data expirarii din token
  const payload = JSON.parse(
    atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
  );

  return {
    token,
    user,
    expiresAt: payload.exp * 1000,
  };
};

// citim sesiunea salvata
export const loadSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));

    if (session?.token && session.user && session.expiresAt > Date.now()) {
      return session;
    }
  } catch {
    // tratam sesiunea invalida
  }

  localStorage.removeItem(SESSION_KEY);
  return null;
};

// salvam sesiunea
export const saveSession = (session) => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

// stergem sesiunea
export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
};
