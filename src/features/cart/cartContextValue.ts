import { createContext } from 'react';
import type { Product } from '../../types';

export interface CartLineView {
  productId: string;
  product: Product | null;
  /** Quantity stored in the cart. */
  quantity: number;
  /** Quantity that can actually be bought (limited by stock). */
  purchasable: number;
  unavailable: boolean;
}

export interface CartContextValue {
  lines: CartLineView[];
  itemCount: number;
  subtotal: number;
  loading: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** Returns an error message, or null on success. */
  addItem: (product: Product, quantity?: number) => Promise<string | null>;
  setQuantity: (productId: string, quantity: number) => Promise<string | null>;
  removeItem: (productId: string) => Promise<string | null>;
  clearCart: () => Promise<void>;
  /** Reloads cart lines and product stock from the server (e.g. after an order). */
  refresh: () => Promise<void>;
}

export const CartContext = createContext<CartContextValue | null>(null);
