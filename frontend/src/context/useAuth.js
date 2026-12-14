
import { useContext } from 'react';
import { AuthContext } from './AuthContext';

// accesam contextul de autentificare
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth trebuie folosit în interiorul AuthProvider.');
  }

  return context;
};
