import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { CheckCircle2, PackageCheck, Wallet } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Input } from '../../components/ui';
import { useCart } from '../../features/cart/useCart';
import { formatCurrency } from '../../features/products/productConstants';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import { placeOrder, readLocalOrders } from '../../services/orderService';
import type { Order } from '../../types';

export default function CheckoutPage() {
  useDocumentTitle('Checkout');
  const { lines, subtotal, loading, clearCart, refresh } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [line, setLine] = useState('');
  const [city, setCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Order | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>(() => readLocalOrders());

  const buyable = lines.filter((l) => !l.unavailable && l.purchasable > 0);
  const hasUnavailable = lines.some((l) => l.unavailable);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const order = await placeOrder({
        items: buyable.map((l) => ({ productId: l.productId, quantity: l.purchasable })),
        shippingAddress: { name, phone, line, city },
      });
      await clearCart();
      await refresh();
      setPlaced(order);
      setRecentOrders(readLocalOrders());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not place your order. Please try again.',
      );
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }

  if (placed) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-12 sm:px-6">
        <div className="glass-panel space-y-5 rounded-3xl p-6 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-state-success-bg text-state-success">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-semibold">Thank you! Your order is confirmed.</h1>
          <p className="text-text-muted">
            Order <strong className="text-text-primary">#{placed.id.slice(0, 8)}</strong> totals{' '}
            <strong className="text-text-primary">{formatCurrency(placed.totalAmount)}</strong> via{' '}
            <strong className="text-text-primary">Cash on Delivery</strong>. Please have cash ready when our courier arrives at{' '}
            <strong className="text-text-primary">{placed.shippingAddress.city}</strong>.
          </p>

          <ul className="mx-auto max-w-md divide-y divide-border-default rounded-2xl border border-border-default bg-bg-surface/80 px-4 py-2 text-left text-sm">
            {placed.items.map((item) => (
              <li key={item.productId} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {item.name} <span className="text-text-muted">× {item.quantity}</span>
                </span>
                <span className="font-semibold">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/store"
              className="inline-flex min-h-[44px] items-center rounded-full bg-accent-primary px-6 py-2.5 text-sm font-semibold text-bg-surface transition-colors duration-200 hover:bg-accent-hover"
            >
              Continue shopping
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center rounded-full border border-border-default bg-bg-surface px-6 py-2.5 text-sm font-semibold text-text-primary transition-colors duration-200 hover:bg-bg-base"
            >
              Need help with delivery?
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!loading && buyable.length === 0) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-12 sm:px-6">
        <EmptyState
          title="Your cart is empty."
          description="Browse our plants, seeds, and remedies — no account needed to check out."
          action={
            <Link
              to="/store"
              className="inline-flex min-h-[44px] items-center rounded-full bg-accent-primary px-6 py-2.5 text-sm font-medium text-bg-surface hover:bg-accent-hover"
            >
              Browse the store
            </Link>
          }
        />

        {recentOrders.length > 0 ? (
          <Card padding="md" className="space-y-3">
            <div className="flex items-center gap-2">
              <PackageCheck className="h-5 w-5 text-accent-primary" aria-hidden="true" />
              <h2 className="text-lg font-semibold">Recent orders from this browser</h2>
            </div>
            <ul className="divide-y divide-border-default text-sm">
              {recentOrders.slice(0, 5).map((ord) => (
                <li key={ord.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-semibold text-text-primary">
                      Order #{ord.id.slice(0, 8)} · {ord.shippingAddress.city}
                    </p>
                    <p className="text-xs text-text-muted">
                      {ord.items.length} {ord.items.length === 1 ? 'item' : 'items'} · Cash on Delivery
                    </p>
                  </div>
                  <span className="font-bold text-text-primary">
                    {formatCurrency(ord.totalAmount)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-6 space-y-1">
        <h1 className="text-3xl font-semibold sm:text-4xl">Guest Checkout</h1>
        <p className="text-sm text-text-muted">
          No sign-in required. Enter your delivery address and pay cash when your plants arrive.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-5">
        <form onSubmit={handleSubmit} className="space-y-4 md:col-span-3">
          <Card padding="lg" className="space-y-4">
            <h2 className="text-xl font-semibold">Delivery details</h2>
            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-state-error/30 bg-state-error-bg px-4 py-3 text-sm font-medium text-state-error"
              >
                {error}
              </div>
            ) : null}
            <Input
              label="Full name"
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Phone number"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              maxLength={20}
              placeholder="+92 300 1234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              label="Street address"
              name="line"
              autoComplete="street-address"
              required
              maxLength={200}
              value={line}
              onChange={(e) => setLine(e.target.value)}
            />
            <Input
              label="City"
              name="city"
              autoComplete="address-level2"
              required
              maxLength={100}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </Card>

          <Card padding="md" className="flex items-start gap-3">
            <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-accent-primary" aria-hidden="true" />
            <div>
              <p className="font-semibold">Cash on delivery</p>
              <p className="text-sm text-text-muted">
                Pay in cash when your order arrives. No card or account needed.
              </p>
            </div>
          </Card>

          <Button
            type="submit"
            size="lg"
            isLoading={submitting}
            disabled={buyable.length === 0 || submitting}
            className="w-full"
          >
            Place order · {formatCurrency(subtotal)}
          </Button>
        </form>

        <aside className="md:col-span-2" aria-label="Order summary">
          <Card padding="md" className="space-y-3">
            <h2 className="text-xl font-semibold">Order summary</h2>
            <ul className="divide-y divide-border-default">
              {buyable.map((l) => (
                <li key={l.productId} className="flex justify-between gap-3 py-2 text-sm">
                  <span>
                    {l.product?.name} <span className="text-text-muted">× {l.purchasable}</span>
                  </span>
                  <span className="font-semibold">
                    {formatCurrency((l.product?.price ?? 0) * l.purchasable)}
                  </span>
                </li>
              ))}
            </ul>
            {hasUnavailable ? (
              <Badge tone="warning" label="Unavailable items are left out" />
            ) : null}
            <div className="flex justify-between border-t border-border-default pt-3 text-base">
              <span className="font-medium">Total</span>
              <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
            </div>
            <p className="text-xs text-text-muted">
              The final total is confirmed by our server when you place the order.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
