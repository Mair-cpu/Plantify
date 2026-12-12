import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from './authContextValue';

/**
 * Returns the active authentication state and auth actions.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
