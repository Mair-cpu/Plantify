import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '../auth/useAuth';
import {
  MAX_LINE_QUANTITY,
  fetchServerCart,
  mergeGuestCartIntoServer,
  readGuestCart,
  removeServerLine,
  saveServerLine,
  writeGuestCart,
  type StoredCartLine,
} from '../../services/cartService';
import { isFirebaseConfigured } from '../../services/firebase';
import { listProducts, peekCachedProducts } from '../../services/productService';
import type { Product } from '../../types';
import { CartContext, type CartContextValue, type CartLineView } from './cartContextValue';

const SAVE_ERROR = 'We could not update your cart. Please try again.';

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid ?? null;

  const [stored, setStored] = useState<StoredCartLine[]>(() => readGuestCart());
  const [products, setProducts] = useState<Map<string, Product>>(
    () => new Map((peekCachedProducts() ?? []).map((p) => [p.id, p])),
  );
  const [cartLoading, setCartLoading] = useState(isFirebaseConfigured);
  const [isOpen, setIsOpen] = useState(false);
  const storedRef = useRef(stored);

  useEffect(() => {
    storedRef.current = stored;
  }, [stored]);

  // Product catalogue used to resolve cart lines (public read).
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let active = true;
    void listProducts()
      .then((items) => {
        if (active) setProducts(new Map(items.map((p) => [p.id, p])));
      })
      .catch(() => {
        // Lines without a resolved product render as unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  // Load guest cart from localStorage (or sync with Firestore if an admin user is signed in).
  useEffect(() => {
    if (authLoading) return;
    let active = true;
    const load: Promise<StoredCartLine[]> = uid
      ? mergeGuestCartIntoServer(uid).catch(() => fetchServerCart(uid).catch(() => []))
      : Promise.resolve(readGuestCart());
    void load.then((lines) => {
      if (!active) return;
      storedRef.current = lines;
      setStored(lines);
      setCartLoading(false);
    });
    return () => {
      active = false;
    };
  }, [uid, authLoading]);

  const persist = useCallback(
    async (next: StoredCartLine[], changed: string, quantity: number): Promise<string | null> => {
      const previous = storedRef.current;
      storedRef.current = next;
      setStored(next);
      if (!uid) {
        writeGuestCart(next);
        return null;
      }
      try {
        if (quantity <= 0) await removeServerLine(uid, changed);
        else await saveServerLine(uid, changed, quantity);
        return null;
      } catch {
        storedRef.current = previous;
        setStored(previous);
        return SAVE_ERROR;
      }
    },
    [uid],
  );

  const setQuantityInternal = useCallback(
    async (productId: string, quantity: number, product: Product | null) => {
      const cap = product ? Math.min(MAX_LINE_QUANTITY, product.stock) : MAX_LINE_QUANTITY;
      const clamped = Math.max(0, Math.min(Math.trunc(quantity), cap));
      const others = storedRef.current.filter((l) => l.productId !== productId);
      const next = clamped > 0 ? [...others, { productId, quantity: clamped }] : others;
      return persist(next, productId, clamped);
    },
    [persist],
  );

  const addItem = useCallback(
    async (product: Product, quantity = 1) => {
      if (product.stock <= 0) return 'Sorry, this item is out of stock.';
      const existing = storedRef.current.find((l) => l.productId === product.id)?.quantity ?? 0;
      if (existing >= product.stock) {
        return `You already have all ${product.stock} available in your cart.`;
      }
      setProducts((prev) => new Map(prev).set(product.id, product));
      return setQuantityInternal(product.id, existing + quantity, product);
    },
    [setQuantityInternal],
  );

  const setQuantity = useCallback(
    (productId: string, quantity: number) =>
      setQuantityInternal(productId, quantity, products.get(productId) ?? null),
    [setQuantityInternal, products],
  );

  const clearCart = useCallback(async () => {
    const previous = storedRef.current;
    storedRef.current = [];
    setStored([]);
    writeGuestCart([]);
    if (uid && previous.length > 0) {
      await Promise.all(
        previous.map((line) => removeServerLine(uid, line.productId).catch(() => undefined)),
      );
    }
  }, [uid]);

  const refresh = useCallback(async () => {
    const [items, lines] = await Promise.all([
      listProducts({ forceRefresh: true }).catch(() => null),
      uid ? fetchServerCart(uid).catch(() => null) : Promise.resolve(readGuestCart()),
    ]);
    if (items) setProducts(new Map(items.map((p) => [p.id, p])));
    if (lines) {
      storedRef.current = lines;
      setStored(lines);
    }
  }, [uid]);

  const removeItem = useCallback(
    (productId: string) => setQuantityInternal(productId, 0, null),
    [setQuantityInternal],
  );

  const lines = useMemo<CartLineView[]>(
    () =>
      stored.map((line) => {
        const product = products.get(line.productId) ?? null;
        const stock = product ? product.stock : 0;
        const purchasable = product ? Math.min(line.quantity, stock) : 0;
        return {
          productId: line.productId,
          product,
          quantity: line.quantity,
          purchasable,
          unavailable: !product || stock <= 0,
        };
      }),
    [stored, products],
  );

  const itemCount = lines.reduce((sum, l) => sum + l.purchasable, 0);
  const subtotal = lines.reduce(
    (sum, l) => sum + (l.product ? l.product.price * l.purchasable : 0),
    0,
  );

  const value: CartContextValue = {
    lines,
    itemCount,
    subtotal,
    loading: cartLoading,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem,
    setQuantity,
    removeItem,
    clearCart,
    refresh,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
