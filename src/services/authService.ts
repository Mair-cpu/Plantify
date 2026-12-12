import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getIdTokenResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { UserProfile } from '../types';
import { auth, isFirebaseConfigured, requireAuth, requireDb } from './firebase';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Maps Firebase Auth error codes to clear, friendly user messages.
 */
export function formatAuthError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code: unknown }).code);
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password. Please check your details and try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in instead.';
      case 'auth/weak-password':
        return 'Please choose a stronger password (at least 6 characters).';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in was cancelled before finishing.';
      case 'auth/popup-blocked':
        return 'Your browser blocked the Google sign-in window. Allow popups and try again.';
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized in Firebase Authentication settings.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      default:
        break;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Something went wrong while signing in. Please try again.';
}

/**
 * Ensures a Firestore profile document exists at `users/{uid}` with non-privileged fields only.
 */
export async function syncUserProfile(user: User): Promise<UserProfile> {
  const firestore = requireDb();
  const userRef = doc(firestore, 'users', user.uid);
  const snapshot = await getDoc(userRef);

  const email = user.email ?? '';
  const fallbackName = email ? email.split('@')[0] : 'Plantify Gardener';
  const displayName = (user.displayName?.trim() || fallbackName).slice(0, 100);

  if (!snapshot.exists()) {
    const created: UserProfile = {
      uid: user.uid,
      email,
      displayName,
      createdAt: new Date().toISOString(),
    };
    await setDoc(userRef, {
      email: created.email,
      displayName: created.displayName,
      createdAt: created.createdAt,
    });
    return created;
  }

  const data = snapshot.data() as Partial<Omit<UserProfile, 'uid'>>;
  const existingCreatedAt =
    typeof data.createdAt === 'string' && data.createdAt.length > 0
      ? data.createdAt
      : new Date().toISOString();

  if (data.email !== email || (user.displayName && data.displayName !== displayName)) {
    await setDoc(
      userRef,
      {
        email,
        displayName,
        createdAt: existingCreatedAt,
      },
      { merge: true },
    );
  }

  return {
    uid: user.uid,
    email,
    displayName: typeof data.displayName === 'string' && data.displayName ? data.displayName : displayName,
    createdAt: existingCreatedAt,
  };
}

export async function checkIsAdmin(user: User, forceRefresh = false): Promise<boolean> {
  const tokenResult = await getIdTokenResult(user, forceRefresh);
  return tokenResult.claims.admin === true;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(requireAuth(), email.trim(), password);
  return credential.user;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(requireAuth(), email.trim(), password);
  const cleanName = displayName.trim();
  if (cleanName) {
    await updateProfile(credential.user, { displayName: cleanName });
  }
  await syncUserProfile(credential.user);
  return credential.user;
}

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(requireAuth(), googleProvider);
  await syncUserProfile(credential.user);
  return credential.user;
}

export async function signInAdminWithEmail(
  email: string,
  password: string,
): Promise<boolean> {
  const signedInUser = await signInWithEmail(email, password);
  const adminOk = await checkIsAdmin(signedInUser, true);
  if (!adminOk) {
    await signOut();
    return false;
  }
  return true;
}

export async function signInAdminWithGoogle(): Promise<boolean> {
  const signedInUser = await signInWithGoogle();
  const adminOk = await checkIsAdmin(signedInUser, true);
  if (!adminOk) {
    await signOut();
    return false;
  }
  return true;
}

export async function signOut(): Promise<void> {
  if (!auth) return;
  await firebaseSignOut(auth);
}

export function subscribeToAuthChanges(
  callback: (user: User | null) => void,
): () => void {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
