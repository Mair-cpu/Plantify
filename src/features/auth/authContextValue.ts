import { createContext } from 'react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../../types';

export interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshClaims: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
