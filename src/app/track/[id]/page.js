'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Truck } from 'lucide-react';
import Shell from '@/components/Shell';
import { getOrder } from '@/lib/orders';
import { getSocket } from '@/lib/socket';

// Customer-facing timeline derived from the real order/sub-order status.
const STEP_DEFS = [
  { k: 'placed',    l: 'Order placed' },
  { k: 'confirmed', l: 'Confirmed' },
  { k: 'on_way',    l: 'Out for delivery' },
  { k: 'delivered', l: 'Delivered' },
];
const STATUS_PROGRESS = {
  stock_check: 0, awaiting_payment: 0, confirmed: 1,
  partially_delivered: 2, delivered: 3,
};
const STATUS_LABEL = {
  stock_check: 'Confirming your order',
  awaiting_payment: 'Awaiting payment',
  confirmed: 'Order confirmed',
  rider_assigned: 'Rider assigned',
  picked: 'Picked up — on the way',
  partially_delivered: 'Partially delivered',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  failed: 'Could not be completed',
};

function buildSteps(status, subStatuses = []) {
  if (['cancelled', 'failed'].includes(status)) return [];
  let progress = STATUS_PROGRESS[status] ?? 0;
  if (subStatuses.some((s) => s === 'picked' || s === 'rider_assigned')) progress = Math.max(progress, 2);
  if (status === 'delivered') progress = 3;
  return STEP_DEFS.map((d, i) => ({ ...d, done: i < progress || progress === 3, active: i === progress && progress < 3 }));
}

function haversineKm(a, b) {
  if (!a || !b) return null;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export default function TrackPage({ params }) {
  const { id } = use(params);
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);
  // Live values arrive over socket — nothing is seeded with fake data.
  const [live, setLive] = useState({ lat: null, lng: null, status: null });

  // Initial order fetch
  useEffect(() => {
    let cancelled = false;
    getOrder(id)
      .then((o) => { if (!cancelled) { setOrder(o); setLive((s) => ({ ...s, status: o?.status ?? null })); } })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
  }, [id]);

  // Subscribe to live updates over socket.io
  useEffect(() => {
    const socket = getSocket();
    socket.emit('join:order', { orderId: id });

    // rider:location is room-scoped, so it's already for this order.
    const onLocation = ({ lat, lng }) => setLive((s) => ({ ...s, lat, lng }));
    const onStatus = (data = {}) => {
      if (data.orderId && data.orderId !== id) return;
      if (data.status) setLive((s) => ({ ...s, status: data.status }));
    };

    socket.on('rider:location', onLocation);
    socket.on('order:status', onStatus);

    return () => {
      socket.off('rider:location', onLocation);
      socket.off('order:status', onStatus);
      socket.emit('leave:order', { orderId: id });
    };
  }, [id]);

  const status = live.status || order?.status || null;
  const subStatuses = (order?.subOrders || []).map((so) => so.status);
  const steps = buildSteps(status, subStatuses);
  const cancelled = ['cancelled', 'failed'].includes(status);

  const riderDoc = (order?.subOrders || []).map((so) => so.riderId).find(Boolean);
  const rider = riderDoc ? { name: riderDoc.name, phone: riderDoc.phone } : null;

  const dest = order?.deliveryAddress ? { lat: order.deliveryAddress.lat, lng: order.deliveryAddress.lng } : null;
  const riderPos = live.lat != null && live.lng != null ? { lat: live.lat, lng: live.lng } : null;
  const distanceKm = haversineKm(riderPos, dest);

  return (
    <Shell>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <Link href={`/orders/${id}`} className="text-[13px] text-ink-3 hover:text-primary">← Order {id}</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-2">Live tracking</h1>

        {loaded && !order ? (
          <div className="mt-6 bg-white border border-line rounded-[24px] p-12 text-center">
            <Truck size={40} className="text-ink-4 mx-auto mb-3" strokeWidth={1.5} />
            <h2 className="font-serif font-semibold text-[22px]">Order not found</h2>
            <p className="text-ink-3 mt-2">We couldn&apos;t load this order. <Link href="/orders" className="text-primary font-bold">View all orders →</Link></p>
          </div>
        ) : (
        <div className="mt-6 grid lg:grid-cols-[1.5fr_1fr] gap-6">
          <div className="rounded-[24px] overflow-hidden border border-line bg-linear-to-br from-tint to-cream relative aspect-[16/10]">
            <div className="absolute inset-0 grid place-items-center text-ink-3 text-[14px]">
              <div className="text-center">
                <MapPin size={48} className="text-primary mx-auto mb-2" />
                <p className="font-semibold">{STATUS_LABEL[status] || 'Tracking your order'}</p>
                {riderPos
                  ? <p className="text-[12px] mt-2 font-mono text-ink-2">📍 {riderPos.lat.toFixed(4)}, {riderPos.lng.toFixed(4)}</p>
                  : <p className="text-[12.5px]">Waiting for the rider to start moving…</p>}
              </div>
            </div>
            {distanceKm != null && !cancelled && (
              <div className="absolute bottom-5 left-5 bg-white rounded-2xl border border-line p-4 shadow-xl max-w-xs">
                <div className="text-[11px] tracking-widest uppercase font-extrabold text-primary">Rider distance</div>
                <div className="font-serif font-bold text-[34px] tracking-tight leading-none my-1">{distanceKm.toFixed(1)} km</div>
                <div className="text-[12.5px] text-ink-3">away from your address</div>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            {rider ? (
              <div className="bg-primary-d text-white rounded-[24px] p-6 bg-hero-gradient">
                <div className="text-[11.5px] tracking-widest uppercase font-extrabold opacity-70">Your rider</div>
                <div className="flex items-center gap-3 mt-2.5">
                  <span className="w-12 h-12 rounded-full bg-accent-warm text-primary-d grid place-items-center font-serif font-extrabold text-[18px]">{(rider.name || '?')[0]}</span>
                  <div>
                    <div className="font-bold text-[16px]">{rider.name || 'Your rider'}</div>
                    {rider.phone && <div className="text-[12.5px] opacity-85">{rider.phone}</div>}
                  </div>
                </div>
                {rider.phone && (
                  <a href={`tel:${rider.phone}`} className="mt-5 h-11 rounded-xl bg-white text-primary font-extrabold text-[13px] inline-flex items-center justify-center gap-2 w-full"><Phone size={14} /> Call rider</a>
                )}
              </div>
            ) : (
              <div className="bg-white border border-line rounded-[24px] p-6 text-center text-ink-3 text-[13.5px]">
                {cancelled ? 'No rider — this order was not delivered.' : 'A rider will be assigned once your order is packed.'}
              </div>
            )}

            <div className="bg-white border border-line rounded-[24px] p-6">
              <h3 className="font-serif font-semibold text-[18px] mb-3 flex items-center gap-2"><Truck size={16} /> Delivery progress</h3>
              {cancelled ? (
                <div className="bg-[#FFEBE6] text-accent rounded-[12px] px-4 py-3 text-[13.5px] font-semibold">
                  {STATUS_LABEL[status]}
                </div>
              ) : (
                <ol className="space-y-3.5">
                  {steps.map((s) => (
                    <li key={s.k} className="flex items-start gap-3">
                      <span className={`w-3 h-3 rounded-full mt-1.5 ${s.done ? 'bg-primary' : 'bg-line border border-line'}`} />
                      <div><div className={`font-bold text-[14px] ${s.active ? 'text-primary' : ''}`}>{s.l}</div></div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </aside>
        </div>
        )}
      </main>
    </Shell>
  );
}
