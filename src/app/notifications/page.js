'use client';

import { useEffect, useState } from 'react';
import { Bell, CheckCircle, Package, ShoppingBag, Truck, XCircle } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import { api } from '@/lib/api';
import { useAppSelector } from '@/redux/hooks';
import { cancelReasonText } from '@/lib/friendlyError';

function ordersToNotifs(orders) {
  const notifs = [];
  for (const order of orders) {
    const shortId = order._id.slice(-6).toUpperCase();
    const base = `Order #${shortId}`;

    if (order.createdAt) {
      notifs.push({
        id: `${order._id}-placed`,
        title: 'Order placed',
        body: `${base} was placed successfully.`,
        type: 'placed',
        time: new Date(order.createdAt),
      });
    }

    for (const sub of order.subOrders ?? []) {
      if (sub.vendorAcceptedAt) {
        notifs.push({
          id: `${sub._id ?? order._id}-confirmed`,
          title: 'Order confirmed',
          body: `${base} has been accepted by the vendor.`,
          type: 'confirmed',
          time: new Date(sub.vendorAcceptedAt),
        });
      }
      if (sub.riderAssignedAt) {
        notifs.push({
          id: `${sub._id ?? order._id}-assigned`,
          title: 'Rider assigned',
          body: `A rider has been assigned to ${base}.`,
          type: 'on_the_way',
          time: new Date(sub.riderAssignedAt),
        });
      }
      if (sub.pickedAt) {
        notifs.push({
          id: `${sub._id ?? order._id}-picked`,
          title: 'Out for delivery',
          body: `${base} has been picked up and is on the way.`,
          type: 'on_the_way',
          time: new Date(sub.pickedAt),
        });
      }
      if (sub.deliveredAt) {
        notifs.push({
          id: `${sub._id ?? order._id}-delivered`,
          title: 'Delivered!',
          body: `${base} has been delivered. Enjoy your groceries!`,
          type: 'delivered',
          time: new Date(sub.deliveredAt),
        });
      }
    }

    if (order.cancelledAt) {
      notifs.push({
        id: `${order._id}-cancelled`,
        title: 'Order cancelled',
        body: `${base} was cancelled.${cancelReasonText(order.cancelReason) && ' ' + cancelReasonText(order.cancelReason)}`,
        type: 'cancelled',
        time: new Date(order.cancelledAt),
      });
    }
  }
  return notifs.sort((a, b) => b.time - a.time);
}

const TYPE_META = {
  placed:    { Icon: ShoppingBag, cls: 'text-primary bg-tint' },
  confirmed: { Icon: Package,     cls: 'text-primary bg-tint' },
  on_the_way:{ Icon: Truck,       cls: 'text-[#1565C0] bg-[#E3F2FD]' },
  delivered: { Icon: CheckCircle, cls: 'text-[#388E3C] bg-tint' },
  cancelled: { Icon: XCircle,     cls: 'text-accent bg-[#FFEBE6]' },
  default:   { Icon: Bell,        cls: 'text-ink-2 bg-line-2' },
};

function relTime(date) {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60)       return 'Just now';
  if (diff < 3600)     return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86_400)   return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 7*86_400) return `${Math.floor(diff / 86_400)}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function NotificationsPage() {
  const token = useAppSelector((s) => s.auth.accessToken);
  const [notifs,  setNotifs]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    api.get('/api/orders?limit=50')
      .then((data) => {
        if (cancelled) return;
        const orders = Array.isArray(data) ? data : (data?.orders ?? data?.data ?? []);
        setNotifs(ordersToNotifs(orders));
        setError(null);
      })
      .catch(() => { if (!cancelled) setError('Failed to load notifications'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [token]);

  return (
    <Shell>
      <main className="max-w-[860px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader eyebrow="Inbox" title="Notifications" />

        {!token ? (
          <div className="bg-white border border-line rounded-[24px] p-12 text-center text-ink-3">
            Sign in to see your notifications.
          </div>
        ) : loading ? (
          <p className="text-[13.5px] text-ink-3">Loading…</p>
        ) : error ? (
          <div className="bg-white border border-line rounded-[24px] p-12 text-center text-ink-3">{error}</div>
        ) : notifs.length === 0 ? (
          <div className="bg-white border border-line rounded-[24px] p-12 text-center">
            <Bell className="mx-auto mb-3 text-ink-4" size={40} strokeWidth={1.5} />
            <p className="font-semibold text-ink-2 mb-1">No notifications yet</p>
            <p className="text-[13px] text-ink-3">Order updates will appear here once you start shopping.</p>
          </div>
        ) : (
          <div className="bg-white border border-line rounded-[24px] divide-y divide-line overflow-hidden">
            {notifs.map((n) => {
              const meta = TYPE_META[n.type] ?? TYPE_META.default;
              return (
                <div key={n.id} className="p-5 flex items-start gap-4 hover:bg-line-2 transition-colors">
                  <span className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${meta.cls}`}>
                    <meta.Icon size={18} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[14px] text-ink">{n.title}</p>
                    <p className="text-[13px] text-ink-3 mt-0.5">{n.body}</p>
                  </div>
                  <span className="text-[11.5px] text-ink-4 whitespace-nowrap mt-1">{relTime(n.time)}</span>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </Shell>
  );
}
