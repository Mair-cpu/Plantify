import {
  collection,
  getDocs,
  orderBy,
  query,
  type DocumentData,
} from 'firebase/firestore';
import type { UserProfile } from '../types';
import { requireDb } from './firebase';

function parseUserDoc(uid: string, raw: DocumentData): UserProfile {
  return {
    uid,
    email: typeof raw.email === 'string' ? raw.email : '',
    displayName:
      typeof raw.displayName === 'string' && raw.displayName.trim()
        ? raw.displayName
        : 'Plantify Gardener',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
  };
}

/**
 * Lists registered user profiles for the read-only Admin directory (excludes user carts).
 */
export async function listAllUsers(): Promise<UserProfile[]> {
  const q = query(collection(requireDb(), 'users'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => parseUserDoc(docSnap.id, docSnap.data()));
}
