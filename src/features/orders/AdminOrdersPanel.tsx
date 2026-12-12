import { useEffect, useMemo, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  Select,
  Skeleton,
  type ToastTone,
} from '../../components/ui';
import { listAllOrders, updateOrderStatus } from '../../services/orderService';
import type { Order, OrderStatus } from '../../types';
import { formatCurrency } from '../products/productConstants';
import { ORDER_STATUSES, ORDER_STATUS_BADGE } from './orderStatus';

export interface AdminOrdersPanelProps {
  onNotify: (message: string, tone: ToastTone) => void;
}

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
];

export function AdminOrdersPanel({ onNotify }: AdminOrdersPanelProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listAllOrders()
      .then((items) => {
        if (active) {
          setOrders(items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load customer orders.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  async function handleStatusChange(order: Order, nextStatus: OrderStatus) {
    if (nextStatus === order.status) return;
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, nextStatus);
      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id ? { ...item, status: nextStatus } : item,
        ),
      );
      onNotify(
        `Order #${order.id.slice(0, 8)} marked as ${ORDER_STATUS_BADGE[nextStatus].label.toLowerCase()}.`,
        'success',
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to update order status.',
        'error',
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold sm:text-3xl">Orders</h2>
          <p className="text-sm text-text-muted">
            Review cash on delivery orders and update fulfillment status.
          </p>
        </div>
        <div className="w-full sm:w-56">
          <Select
            label="Filter by status"
            name="orderStatusFilter"
            options={STATUS_FILTER_OPTIONS}
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as 'all' | OrderStatus)
            }
          />
        </div>
      </div>

      {error ? (
        <Card className="border-state-error/30 bg-state-error-bg/40">
          <p role="alert" className="text-sm font-medium text-state-error">
            {error}
          </p>
        </Card>
      ) : loading ? (
        <Card className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </Card>
      ) : visibleOrders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="No orders match"
          description={
            orders.length === 0
              ? 'Customer cash on delivery orders will appear here once placed.'
              : 'No orders match the selected status filter.'
          }
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="visually-hidden">
                Customer orders management table
              </caption>
              <thead className="border-b border-border-default bg-bg-base/70 text-xs uppercase tracking-wide text-text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Order
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Customer &amp; Delivery
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Items
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Total
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default/60">
                {visibleOrders.map((order) => {
                  const badge = ORDER_STATUS_BADGE[order.status];
                  const shortId = order.id.slice(0, 8);
                  const isBusy = updatingId === order.id;

                  return (
                    <tr key={order.id} className="align-top hover:bg-bg-base/35">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-text-primary">
                          #{shortId}
                        </p>
                        <p className="text-xs text-text-muted">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : '—'}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-accent-hover">
                          Cash on delivery
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-text-primary">
                          {order.shippingAddress.name}
                        </p>
                        <p className="text-xs text-text-muted">
                          {order.shippingAddress.phone}
                        </p>
                        <p className="text-xs text-text-muted">
                          {order.shippingAddress.line}, {order.shippingAddress.city}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <ul className="space-y-1">
                          {order.items.map((item) => (
                            <li key={item.productId} className="text-text-primary">
                              {item.name}{' '}
                              <span className="text-text-muted">
                                × {item.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </td>

                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-text-primary">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-2">
                          <Badge tone={badge.tone} label={badge.label} />
                          <select
                            name={`status-${order.id}`}
                            aria-label={`Update status for order #${shortId}`}
                            disabled={isBusy}
                            value={order.status}
                            onChange={(event) =>
                              void handleStatusChange(
                                order,
                                event.target.value as OrderStatus,
                              )
                            }
                            className="min-h-[44px] rounded-xl border border-border-default bg-bg-surface px-3 py-1.5 text-sm font-medium text-text-primary hover:border-accent-hover disabled:opacity-50"
                          >
                            {ORDER_STATUSES.map((statusOption) => (
                              <option key={statusOption} value={statusOption}>
                                {ORDER_STATUS_BADGE[statusOption].label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
