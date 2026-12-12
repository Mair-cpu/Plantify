import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { requireDb } from './firebase';

export interface StoredCartLine {
  productId: string;
  quantity: number;
}

export const MAX_LINE_QUANTITY = 99;
const GUEST_KEY = 'plantify.guestCart';

function isValidLine(value: unknown): value is StoredCartLine {
  if (typeof value !== 'object' || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.productId === 'string' &&
    line.productId.length > 0 &&
    typeof line.quantity === 'number' &&
    Number.isInteger(line.quantity) &&
    line.quantity >= 1 &&
    line.quantity <= MAX_LINE_QUANTITY
  );
}

export function readGuestCart(): StoredCartLine[] {
  try {
    const raw = window.localStorage.getItem(GUEST_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidLine) : [];
  } catch {
    return [];
  }
}

export function writeGuestCart(lines: StoredCartLine[]): void {
  try {
    if (lines.length === 0) {
      window.localStorage.removeItem(GUEST_KEY);
    } else {
      window.localStorage.setItem(GUEST_KEY, JSON.stringify(lines));
    }
  } catch {
    // Storage can be unavailable (private mode); the in-memory cart still works.
  }
}

export async function fetchServerCart(uid: string): Promise<StoredCartLine[]> {
  const snapshot = await getDocs(collection(requireDb(), 'users', uid, 'cart'));
  const lines: StoredCartLine[] = [];
  snapshot.forEach((docSnap) => {
    const quantity: unknown = docSnap.data().quantity;
    const line = { productId: docSnap.id, quantity };
    if (isValidLine(line)) lines.push(line);
  });
  return lines;
}

export async function saveServerLine(
  uid: string,
  productId: string,
  quantity: number,
): Promise<void> {
  await setDoc(doc(requireDb(), 'users', uid, 'cart', productId), {
    quantity,
    updatedAt: new Date().toISOString(),
  });
}

export async function removeServerLine(uid: string, productId: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'users', uid, 'cart', productId));
}

/**
 * Merges the guest cart into the signed-in user's cart (quantities add, capped at 99),
 * clears the guest cart, and returns the merged lines.
 */
export async function mergeGuestCartIntoServer(uid: string): Promise<StoredCartLine[]> {
  const guest = readGuestCart();
  const server = await fetchServerCart(uid);
  if (guest.length === 0) return server;

  const merged = new Map<string, number>(server.map((l) => [l.productId, l.quantity]));
  for (const line of guest) {
    merged.set(
      line.productId,
      Math.min(MAX_LINE_QUANTITY, (merged.get(line.productId) ?? 0) + line.quantity),
    );
  }

  const firestore = requireDb();
  const batch = writeBatch(firestore);
  const now = new Date().toISOString();
  for (const line of guest) {
    batch.set(doc(firestore, 'users', uid, 'cart', line.productId), {
      quantity: merged.get(line.productId),
      updatedAt: now,
    });
  }
  await batch.commit();
  writeGuestCart([]);

  return Array.from(merged, ([productId, quantity]) => ({ productId, quantity }));
}
