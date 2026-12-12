import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import {
  checkIsAdmin,
  signInWithEmail,
  signInWithGoogle,
  signOut as authSignOut,
  signUpWithEmail,
  subscribeToAuthChanges,
  syncUserProfile,
} from '../../services/authService';
import { isFirebaseConfigured } from '../../services/firebase';
import type { UserProfile } from '../../types';
import { AuthContext, type AuthContextValue } from './authContextValue';

export interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Provides Firebase authentication state, Firestore user profile, and admin claim status.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      if (!active) return;

      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      void Promise.all([
        syncUserProfile(nextUser).catch(() => ({
          uid: nextUser.uid,
          email: nextUser.email ?? '',
          displayName: nextUser.displayName ?? 'Plantify Admin',
          createdAt: new Date().toISOString(),
        })),
        checkIsAdmin(nextUser).catch(() => false),
      ])
        .then(([syncedProfile, adminFlag]) => {
          if (!active) return;
          setProfile(syncedProfile);
          setIsAdmin(adminFlag);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmail(email, password);
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      await signUpWithEmail(email, password, displayName);
    },
    [],
  );

  const signInGoogle = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const signOut = useCallback(async () => {
    await authSignOut();
  }, []);

  const refreshClaims = useCallback(async () => {
    if (!user) return false;
    const adminFlag = await checkIsAdmin(user, true);
    setIsAdmin(adminFlag);
    return adminFlag;
  }, [user]);

  const value: AuthContextValue = {
    user,
    profile,
    isAdmin,
    loading,
    isConfigured: isFirebaseConfigured,
    signIn,
    signUp,
    signInGoogle,
    signOut,
    refreshClaims,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
