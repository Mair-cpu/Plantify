import { useEffect, useState } from 'react';
import { Badge, Card, Skeleton } from '../../components/ui';
import { formatCurrency } from '../products/productConstants';
import { listMyOrders } from '../../services/orderService';
import type { Order } from '../../types';
import { ORDER_STATUS_BADGE } from './orderStatus';

export function OrderHistory({ uid }: { uid: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listMyOrders(uid)
      .then((items) => {
        if (active) setOrders(items);
      })
      .catch(() => {
        if (active) setError('We could not load your orders right now.');
      });
    return () => {
      active = false;
    };
  }, [uid]);

  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-semibold">Order history</h2>
      {error ? (
        <p role="alert" className="text-sm font-medium text-state-error">
          {error}
        </p>
      ) : orders === null ? (
        <Skeleton className="h-16 w-full" />
      ) : orders.length === 0 ? (
        <p className="text-sm text-text-muted">No orders yet. Your cash on delivery orders will show up here.</p>
      ) : (
        <ul className="divide-y divide-border-default">
          {orders.map((o) => {
            const badge = ORDER_STATUS_BADGE[o.status];
            return (
              <li key={o.id} className="space-y-1.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">Order #{o.id.slice(0, 8)}</span>
                  <Badge tone={badge.tone} label={badge.label} />
                </div>
                <p className="text-sm text-text-muted">
                  {o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">{formatCurrency(o.totalAmount)}</span>{' '}
                  <span className="text-text-muted">· {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : ''} · Cash on delivery</span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
