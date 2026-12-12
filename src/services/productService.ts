import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import type {
  CareLevel,
  Product,
  ProductCategory,
  SunlightLevel,
  WaterLevel,
} from '../types';
import { requireDb } from './firebase';

export interface ProductInput {
  name: string;
  botanicalName: string;
  category: ProductCategory;
  price: number;
  stock: number;
  careLevel: CareLevel;
  sunlight: SunlightLevel;
  water: WaterLevel;
  imageUrl: string;
  description: string;
  remedyFor: string[];
}

export interface ListProductsOptions {
  /** Bypass cache and force a fresh Firestore read (e.g. after checkout or admin mutations). */
  forceRefresh?: boolean;
}

interface ProductsCachePayload {
  updatedAt: number;
  items: Product[];
}

const SESSION_CACHE_KEY = 'plantify.session.products.v1';
/** Within 3 minutes, serve directly from memory/sessionStorage with zero Firestore reads. */
const FRESH_TTL_MS = 3 * 60 * 1000;
/** Up to 30 minutes, render cached products instantly (0ms) while revalidating silently. */
const MAX_STALE_TTL_MS = 30 * 60 * 1000;

let memoryCache: ProductsCachePayload | null = null;
let inflightListPromise: Promise<Product[]> | null = null;

const VALID_CATEGORIES = new Set<ProductCategory>([
  'indoor',
  'outdoor',
  'succulents',
  'seeds',
  'tools',
]);
const VALID_CARE = new Set<CareLevel>(['easy', 'moderate', 'expert']);
const VALID_SUNLIGHT = new Set<SunlightLevel>(['low', 'medium', 'bright']);
const VALID_WATER = new Set<WaterLevel>(['low', 'moderate', 'frequent']);

function parseEnum<T extends string>(value: unknown, valid: Set<T>, fallback: T): T {
  return typeof value === 'string' && valid.has(value as T) ? (value as T) : fallback;
}

function parseProductDoc(id: string, raw: DocumentData): Product {
  const remedyList = Array.isArray(raw.remedyFor)
    ? raw.remedyFor.filter(
        (item): item is string => typeof item === 'string' && item.trim().length > 0,
      )
    : [];

  return {
    id,
    name: typeof raw.name === 'string' ? raw.name : 'Unnamed Plant',
    botanicalName: typeof raw.botanicalName === 'string' ? raw.botanicalName : '',
    category: parseEnum(raw.category, VALID_CATEGORIES, 'indoor'),
    price: typeof raw.price === 'number' && Number.isFinite(raw.price) ? raw.price : 0,
    stock:
      typeof raw.stock === 'number' && Number.isFinite(raw.stock)
        ? Math.max(0, Math.trunc(raw.stock))
        : 0,
    careLevel: parseEnum(raw.careLevel, VALID_CARE, 'easy'),
    sunlight: parseEnum(raw.sunlight, VALID_SUNLIGHT, 'medium'),
    water: parseEnum(raw.water, VALID_WATER, 'moderate'),
    imageUrl: typeof raw.imageUrl === 'string' ? raw.imageUrl : '',
    description: typeof raw.description === 'string' ? raw.description : '',
    remedyFor: remedyList,
    createdAt:
      typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

function readSessionCacheEntry(): ProductsCachePayload | null {
  const now = Date.now();
  if (memoryCache && now - memoryCache.updatedAt <= MAX_STALE_TTL_MS) {
    return memoryCache;
  }
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof (parsed as { updatedAt?: unknown }).updatedAt !== 'number' ||
      !Array.isArray((parsed as { items?: unknown }).items)
    ) {
      return null;
    }
    const updatedAt = (parsed as { updatedAt: number }).updatedAt;
    if (now - updatedAt > MAX_STALE_TTL_MS) {
      window.sessionStorage.removeItem(SESSION_CACHE_KEY);
      return null;
    }
    const items = (parsed as { items: unknown[] }).items.flatMap((entry) => {
      if (typeof entry !== 'object' || entry === null) return [];
      const rec = entry as DocumentData & { id?: unknown };
      if (typeof rec.id !== 'string' || !rec.id) return [];
      return [parseProductDoc(rec.id, rec)];
    });
    const hydrated: ProductsCachePayload = { updatedAt, items };
    memoryCache = hydrated;
    return hydrated;
  } catch {
    return null;
  }
}

function writeSessionCache(items: Product[]): void {
  const payload: ProductsCachePayload = {
    updatedAt: Date.now(),
    items,
  };
  memoryCache = payload;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function invalidateProductsCache(): void {
  memoryCache = null;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SESSION_CACHE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Synchronously returns cached catalog products from memory or `sessionStorage`
 * so page transitions to `/store`, `/`, or `/store/:id` render in 0ms without skeleton flashes.
 */
export function peekCachedProducts(): Product[] | null {
  return readSessionCacheEntry()?.items ?? null;
}

export function peekCachedProductById(productId: string): Product | null {
  const items = peekCachedProducts();
  if (!items) return null;
  return items.find((item) => item.id === productId) ?? null;
}

function sanitizeProductInput(input: ProductInput): Omit<Product, 'id' | 'createdAt'> {
  const name = input.name.trim().slice(0, 150);
  if (!name) {
    throw new Error('Product name is required.');
  }

  const price = Math.round(Number(input.price) * 100) / 100;
  if (!Number.isFinite(price) || price < 0) {
    throw new Error('Price must be 0 or greater.');
  }

  const stock = Math.trunc(Number(input.stock));
  if (!Number.isFinite(stock) || stock < 0) {
    throw new Error('Stock must be a whole number (0 or greater).');
  }

  const remedyFor = Array.from(
    new Set(
      input.remedyFor
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
    ),
  ).slice(0, 50);

  return {
    name,
    botanicalName: input.botanicalName.trim().slice(0, 150),
    category: parseEnum(input.category, VALID_CATEGORIES, 'indoor'),
    price,
    stock,
    careLevel: parseEnum(input.careLevel, VALID_CARE, 'easy'),
    sunlight: parseEnum(input.sunlight, VALID_SUNLIGHT, 'medium'),
    water: parseEnum(input.water, VALID_WATER, 'moderate'),
    imageUrl: input.imageUrl.trim().slice(0, 2048),
    description: input.description.trim().slice(0, 5000),
    remedyFor,
  };
}

async function fetchProductsFromFirestore(): Promise<Product[]> {
  if (inflightListPromise) {
    return inflightListPromise;
  }
  const request = (async () => {
    const firestore = requireDb();
    const q = query(collection(firestore, 'products'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((docSnap) =>
      parseProductDoc(docSnap.id, docSnap.data()),
    );
    writeSessionCache(items);
    return items;
  })();

  inflightListPromise = request;
  try {
    return await request;
  } finally {
    inflightListPromise = null;
  }
}

export async function listProducts(
  options: ListProductsOptions = {},
): Promise<Product[]> {
  if (!options.forceRefresh) {
    const cached = readSessionCacheEntry();
    if (cached && Date.now() - cached.updatedAt <= FRESH_TTL_MS) {
      return cached.items;
    }
    if (cached) {
      // Stale-while-revalidate: trigger background refresh and return cached items immediately.
      void fetchProductsFromFirestore().catch(() => undefined);
      return cached.items;
    }
  }
  return fetchProductsFromFirestore();
}

export async function getProductById(productId: string): Promise<Product | null> {
  const cachedEntry = readSessionCacheEntry();
  if (cachedEntry && Date.now() - cachedEntry.updatedAt <= FRESH_TTL_MS) {
    const hit = cachedEntry.items.find((item) => item.id === productId);
    if (hit) return hit;
  }

  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, 'products', productId));
  if (!snap.exists()) return null;
  const parsed = parseProductDoc(snap.id, snap.data());

  if (cachedEntry) {
    const existsInCache = cachedEntry.items.some((item) => item.id === productId);
    if (existsInCache) {
      writeSessionCache(
        cachedEntry.items.map((item) => (item.id === productId ? parsed : item)),
      );
    }
  }
  return parsed;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const firestore = requireDb();
  const payload = {
    ...sanitizeProductInput(input),
    createdAt: new Date().toISOString(),
  };
  const docRef = await addDoc(collection(firestore, 'products'), payload);
  const created: Product = {
    id: docRef.id,
    ...payload,
  };
  const existing = readSessionCacheEntry();
  if (existing) {
    writeSessionCache([created, ...existing.items]);
  }
  return created;
}

export async function updateProduct(
  productId: string,
  input: ProductInput,
): Promise<void> {
  const firestore = requireDb();
  const sanitized = sanitizeProductInput(input);
  await updateDoc(doc(firestore, 'products', productId), sanitized);
  const existing = readSessionCacheEntry();
  if (existing) {
    writeSessionCache(
      existing.items.map((item) =>
        item.id === productId ? { ...item, ...sanitized } : item,
      ),
    );
  }
}

export async function updateProductStock(
  productId: string,
  nextStock: number,
): Promise<void> {
  const firestore = requireDb();
  const safeStock = Math.max(0, Math.trunc(nextStock));
  await updateDoc(doc(firestore, 'products', productId), { stock: safeStock });
  const existing = readSessionCacheEntry();
  if (existing) {
    writeSessionCache(
      existing.items.map((item) =>
        item.id === productId ? { ...item, stock: safeStock } : item,
      ),
    );
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'products', productId));
  const existing = readSessionCacheEntry();
  if (existing) {
    writeSessionCache(existing.items.filter((item) => item.id !== productId));
  }
}
