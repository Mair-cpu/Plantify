import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.storageBucket &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId,
);

let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  const alreadyInitialized = getApps().length > 0;
  const firebaseApp: FirebaseApp = alreadyInitialized
    ? getApp()
    : initializeApp(firebaseConfig);

  authInstance = getAuth(firebaseApp);
  if (alreadyInitialized) {
    dbInstance = getFirestore(firebaseApp);
  } else {
    try {
      dbInstance = initializeFirestore(firebaseApp, {
        experimentalAutoDetectLongPolling: true,
      });
    } catch {
      dbInstance = getFirestore(firebaseApp);
    }
  }
  storageInstance = getStorage(firebaseApp);
}

export const auth = authInstance;
export const db = dbInstance;
export const storage = storageInstance;

export function requireAuth(): Auth {
  if (!authInstance) {
    throw new Error('Firebase Auth is not configured. Add VITE_FIREBASE_* keys to .env.');
  }
  return authInstance;
}

export function requireDb(): Firestore {
  if (!dbInstance) {
    throw new Error('Cloud Firestore is not configured. Add VITE_FIREBASE_* keys to .env.');
  }
  return dbInstance;
}

export function requireStorage(): FirebaseStorage {
  if (!storageInstance) {
    throw new Error('Firebase Storage is not configured. Add VITE_FIREBASE_* keys to .env.');
  }
  return storageInstance;
}
