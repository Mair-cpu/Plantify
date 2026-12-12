import type { BadgeTone } from '../../components/ui';
import type { OrderStatus } from '../../types';

export const ORDER_STATUS_BADGE: Record<OrderStatus, { tone: BadgeTone; label: string }> = {
  pending: { tone: 'warning', label: 'Pending' },
  confirmed: { tone: 'neutral', label: 'Confirmed' },
  shipped: { tone: 'neutral', label: 'Shipped' },
  delivered: { tone: 'success', label: 'Delivered' },
};

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered'];
