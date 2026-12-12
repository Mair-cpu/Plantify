import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import type { Order, OrderItem, OrderStatus, PaymentMethod, ShippingAddress } from '../types';
import { apiPostJson } from './apiClient';
import { requireDb } from './firebase';
import { invalidateProductsCache } from './productService';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered'];
const GUEST_ID_KEY = 'plantify.guestId';
const RECENT_ORDERS_KEY = 'plantify.recentOrders';
const MAX_LOCAL_ORDERS = 15;

export interface PlaceOrderInput {
  items: { productId: string; quantity: number }[];
  shippingAddress: ShippingAddress;
}

function getOrCreateGuestId(): string {
  try {
    const existing = window.localStorage.getItem(GUEST_ID_KEY);
    if (existing && /^[A-Za-z0-9_-]{4,64}$/.test(existing)) {
      return existing;
    }
    const created = `guest_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    window.localStorage.setItem(GUEST_ID_KEY, created);
    return created;
  } catch {
    return 'guest';
  }
}

function parseItems(raw: unknown): OrderItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item: unknown) => {
    if (typeof item !== 'object' || item === null) return [];
    const i = item as Record<string, unknown>;
    if (
      typeof i.productId === 'string' &&
      typeof i.name === 'string' &&
      typeof i.price === 'number' &&
      typeof i.quantity === 'number'
    ) {
      return [{ productId: i.productId, name: i.name, price: i.price, quantity: i.quantity }];
    }
    return [];
  });
}

function parseAddress(raw: unknown): ShippingAddress {
  const a = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  return { name: str(a.name), phone: str(a.phone), line: str(a.line), city: str(a.city) };
}

function parseOrder(id: string, raw: DocumentData): Order {
  const status = STATUSES.includes(raw.status) ? (raw.status as OrderStatus) : 'pending';
  return {
    id,
    userId: typeof raw.userId === 'string' ? raw.userId : '',
    items: parseItems(raw.items),
    totalAmount: typeof raw.totalAmount === 'number' ? raw.totalAmount : 0,
    paymentMethod: 'cod' as PaymentMethod,
    status,
    shippingAddress: parseAddress(raw.shippingAddress),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
  };
}

export function readLocalOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(RECENT_ORDERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry: unknown) => {
      if (typeof entry !== 'object' || entry === null) return [];
      const record = entry as DocumentData & { id?: unknown };
      if (typeof record.id !== 'string' || !record.id) return [];
      return [parseOrder(record.id, record)];
    });
  } catch {
    return [];
  }
}

function saveLocalOrder(order: Order): void {
  try {
    const current = readLocalOrders().filter((existing) => existing.id !== order.id);
    const updated = [order, ...current].slice(0, MAX_LOCAL_ORDERS);
    window.localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
}

/** Orders are created by the FastAPI server so prices, totals and stock cannot be tampered with. */
export async function placeOrder(input: PlaceOrderInput): Promise<Order> {
  const created = await apiPostJson<DocumentData & { id: string }>('/orders', {
    ...input,
    guestId: getOrCreateGuestId(),
  });
  const order = parseOrder(created.id, created);
  saveLocalOrder(order);
  invalidateProductsCache();
  return order;
}

export async function listMyOrders(uid: string): Promise<Order[]> {
  const q = query(
    collection(requireDb(), 'orders'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => parseOrder(d.id, d.data()));
}

export async function listAllOrders(): Promise<Order[]> {
  const q = query(collection(requireDb(), 'orders'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => parseOrder(d.id, d.data()));
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  await updateDoc(doc(requireDb(), 'orders', orderId), { status });
}
