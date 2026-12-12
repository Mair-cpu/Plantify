import { Link } from 'react-router';
import { Minus, Plus, ShoppingBag, Sprout, Trash2 } from 'lucide-react';
import { Badge, Drawer, ResponsiveImage } from '../../components/ui';
import { CATEGORY_LABELS, formatCurrency } from '../products/productConstants';
import { useCart } from './useCart';

export function CartDrawer() {
  const { lines, subtotal, itemCount, loading, isOpen, closeCart, setQuantity, removeItem } =
    useCart();

  return (
    <Drawer open={isOpen} onClose={closeCart} title={`Your cart (${itemCount})`}>
      {loading ? (
        <p className="p-5 text-text-muted" role="status">
          Loading your cart…
        </p>
      ) : lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-bg-base text-accent-primary">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="text-lg font-semibold">Your cart is empty.</p>
          <p className="text-text-muted">Let&apos;s find you a plant.</p>
          <Link
            to="/store"
            onClick={closeCart}
            className="inline-flex min-h-[44px] items-center rounded-full bg-accent-primary px-6 py-2.5 text-sm font-medium text-bg-surface hover:bg-accent-hover"
          >
            Browse the store
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-border-default overflow-y-auto px-5">
            {lines.map((line) => {
              const p = line.product;
              const name = p?.name ?? 'Item no longer available';
              return (
                <li key={line.productId} className="flex gap-3 py-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border-default bg-bg-base">
                    {p?.imageUrl ? (
                      <ResponsiveImage
                        src={p.imageUrl}
                        alt=""
                        width={80}
                        height={80}
                        sizes="80px"
                        widths={[96, 160]}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-accent-leaf">
                        <Sprout className="h-7 w-7" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{name}</p>
                        {p ? (
                          <p className="text-xs text-text-muted">{CATEGORY_LABELS[p.category]}</p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => void removeItem(line.productId)}
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-state-error hover:bg-state-error-bg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {line.unavailable ? (
                      <Badge tone="error" label="Unavailable" />
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1" role="group" aria-label={`Quantity for ${name}`}>
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${name}`}
                              onClick={() => void setQuantity(line.productId, line.purchasable - 1)}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border-default hover:bg-bg-base cursor-pointer"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-8 text-center font-semibold" aria-live="polite">
                              {line.purchasable}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${name}`}
                              disabled={!p || line.purchasable >= p.stock}
                              onClick={() => void setQuantity(line.productId, line.purchasable + 1)}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border-default hover:bg-bg-base disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <span className="font-semibold">
                            {formatCurrency((p?.price ?? 0) * line.purchasable)}
                          </span>
                        </div>
                        {line.quantity > line.purchasable ? (
                          <p className="text-xs font-medium text-state-warning">
                            Only {line.purchasable} left in stock.
                          </p>
                        ) : null}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="space-y-3 border-t border-border-default bg-bg-surface px-5 py-4">
            <div className="flex items-center justify-between text-base">
              <span className="font-medium">Subtotal</span>
              <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
            </div>
            <p className="text-xs text-text-muted">
              Final prices are confirmed when you place your order. Pay cash on delivery.
            </p>
            <Link
              to="/checkout"
              onClick={closeCart}
              aria-disabled={itemCount === 0}
              className={[
                'inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-accent-primary px-6 py-3 text-base font-medium text-bg-surface hover:bg-accent-hover',
                itemCount === 0 ? 'pointer-events-none opacity-50' : '',
              ].join(' ')}
            >
              Checkout
            </Link>
          </div>
        </>
      )}
    </Drawer>
  );
}
