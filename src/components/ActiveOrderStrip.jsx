'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, X } from 'lucide-react';
import { useAppSelector } from '@/redux/hooks';
import { api } from '@/lib/api';
import { getSocket } from '@/lib/socket';

const ACTIVE_STATUSES = new Set(['confirmed', 'awaiting_payment', 'on_the_way', 'partially_delivered']);

const STATUS_LABEL = {
  confirmed:           'Order confirmed — preparing now',
  awaiting_payment:    'Awaiting payment',
  on_the_way:          'Rider is on the way',
  partially_delivered: 'Partially delivered',
};

const STATUS_COLOR = {
  confirmed:           '#1B5E20',
  awaiting_payment:    '#C77A0F',
  on_the_way:          '#1565C0',
  partially_delivered: '#6b7771',
};

export default function ActiveOrderStrip() {
  const token = useAppSelector((s) => s.auth.accessToken);
  const [order,     setOrder]     = useState(null);
  const [dismissed, setDismissed] = useState(false);

  const fetchActive = async () => {
    try {
      const data = await api.get('/api/orders?limit=10');
      const orders = Array.isArray(data) ? data : (data?.orders ?? data?.data ?? []);
      return orders.find((o) => ACTIVE_STATUSES.has(o.status)) ?? null;
    } catch { return null; }
  };

  useEffect(() => {
    if (!token) { setOrder(null); return; }
    setDismissed(false);
    fetchActive().then(setOrder);

    const socket = getSocket();

    const onConfirmed = () => fetchActive().then(setOrder);

    const onStatus = ({ orderId, status }) => {
      if (!ACTIVE_STATUSES.has(status)) {
        setOrder((prev) => (prev?._id === orderId ? null : prev));
      } else {
        setOrder((prev) => prev?._id === orderId ? { ...prev, status } : prev);
      }
    };

    socket.on('order:confirmed', onConfirmed);
    socket.on('order:status',    onStatus);
    return () => {
      socket.off('order:confirmed', onConfirmed);
      socket.off('order:status',    onStatus);
    };
  }, [token]);

  if (!order || dismissed) return null;

  const label = STATUS_LABEL[order.status] ?? 'Order in progress';
  const color = STATUS_COLOR[order.status] ?? '#1B5E20';
  const itemSummary = order.items?.slice(0, 2).map((i) => i.name).join(', ');

  return (
    <div
      className="w-full px-4 py-2.5 flex items-center gap-3"
      style={{ backgroundColor: color, color: '#fff' }}
    >
      <Package size={16} strokeWidth={2} className="shrink-0 opacity-90" />
      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-3">
        <span className="font-bold text-[13px] leading-snug">{label}</span>
        {itemSummary && (
          <span className="text-[12px] opacity-75 truncate hidden sm:inline">· {itemSummary}</span>
        )}
      </div>
      <Link
        href={`/orders/${order._id}`}
        className="shrink-0 text-[12px] font-extrabold underline underline-offset-2 opacity-90 hover:opacity-100"
      >
        Track
      </Link>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
        aria-label="Dismiss"
      >
        <X size={15} strokeWidth={2.5} />
      </button>
    </div>
  );
}
