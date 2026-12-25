'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { KeyRound, Phone, Truck } from 'lucide-react';
import Shell from '@/components/Shell';
import { api } from '@/lib/api';
import CancelOrder, { RefundNote } from '@/components/CancelOrder';
import { useLiveOrder } from '@/lib/useLiveOrder';
import { getSocket } from '@/lib/socket';
import { STEP_DEFS, deriveStatus, statusLabel, stepProgress } from '@/lib/orderStatus';

function buildSteps(order) {
  if (!order || ['cancelled', 'failed'].includes(order.status)) return [];
  const progress = stepProgress(order);
  return STEP_DEFS.map((d, i) => ({ ...d, done: i < progress || progress === 3, active: i === progress && progress < 3 }));
}

export default function TrackPage({ params }) {
  const { id } = use(params);
  const { order, loaded, refresh } = useLiveOrder(id);
  const [liveStatus, setLiveStatus] = useState(null);
  const [otp, setOtp] = useState(null);

  // Persisted delivery OTP.
  useEffect(() => {
    let cancelled = false;
    api.get('/api/delivery/customer/active-otps')
      .then((d) => { if (!cancelled) setOtp(d?.otps?.[id]?.deliveryOtp ?? null); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [id]);

  // Live status + OTP over socket (no live map — statuses only).
  useEffect(() => {
    const socket = getSocket();
    socket.emit('join:order', { orderId: id });
    const onStatus = (data = {}) => {
      if (data.orderId && data.orderId !== id) return;
      if (data.status) setLiveStatus(data.status);
    };
    const onOtp = ({ otp: o } = {}) => { if (o) setOtp(o); };
    socket.on('order:status', onStatus);
    socket.on('order:delivery-otp', onOtp);
    return () => {
      socket.off('order:status', onStatus);
      socket.off('order:delivery-otp', onOtp);
      socket.emit('leave:order', { orderId: id });
    };
  }, [id]);

  // Merge the freshest status into the order for derivation.
  const merged = order ? { ...order, status: liveStatus || order.status } : null;
  const status = merged?.status || null;
  const derived = merged ? deriveStatus(merged) : null;
  const steps = buildSteps(merged);
  const cancelled = ['cancelled', 'failed'].includes(status);

  const riderDoc = (order?.subOrders || []).map((so) => so.riderId).find(Boolean);
  const rider = riderDoc ? { name: riderDoc.name, phone: riderDoc.phone } : null;

  return (
    <Shell>
      <main className="max-w-[880px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <Link href={`/orders/${id}`} className="text-[13px] text-ink-3 hover:text-primary">← Order #{id.slice(-6).toUpperCase()}</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-2">Order status</h1>

        {/* First on the page: there may be only seconds left to use it. */}
        {!cancelled && <CancelOrder order={order} onChange={refresh} className="mt-6" />}

        {loaded && !order ? (
          <div className="mt-6 bg-white border border-line rounded-[24px] p-12 text-center">
            <Truck size={40} className="text-ink-4 mx-auto mb-3" strokeWidth={1.5} />
            <h2 className="font-serif font-semibold text-[22px]">Order not found</h2>
            <p className="text-ink-3 mt-2">We couldn&apos;t load this order. <Link href="/orders" className="text-primary font-bold">View all orders →</Link></p>
          </div>
        ) : (
        <div className="mt-6 grid lg:grid-cols-[1.4fr_1fr] gap-6">
          {/* STATUS TIMELINE */}
          <div className="bg-white border border-line rounded-[24px] p-6">
            <div className="text-[11.5px] tracking-widest uppercase font-extrabold text-primary">Current status</div>
            <div className="font-serif font-bold text-[24px] tracking-tight mt-1 mb-5">{statusLabel(derived)}</div>
            {cancelled ? (
              <div className="bg-[#FFEBE6] text-accent rounded-[12px] px-4 py-3 text-[13.5px] font-semibold">
                {statusLabel(status)}
                <RefundNote order={merged} />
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

          <aside className="space-y-4">
            {/* DELIVERY OTP */}
            {otp && !cancelled && (
              <div className="bg-primary-d text-white rounded-[24px] p-6 bg-hero-gradient">
                <div className="text-[11.5px] tracking-widest uppercase font-extrabold opacity-70 flex items-center gap-1.5"><KeyRound size={13} /> Delivery OTP</div>
                <div className="font-serif font-bold text-[40px] tracking-[0.15em] mt-1">{otp}</div>
                <p className="text-[12.5px] opacity-85 mt-1">Share this with the rider to confirm delivery.</p>
              </div>
            )}

            {/* RIDER */}
            {rider ? (
              <div className="bg-white border border-line rounded-[24px] p-6">
                <div className="text-[11.5px] tracking-widest uppercase font-extrabold text-ink-3">Your rider</div>
                <div className="flex items-center gap-3 mt-2.5">
                  <span className="w-12 h-12 rounded-full bg-tint text-primary grid place-items-center font-serif font-extrabold text-[18px]">{(rider.name || '?')[0]}</span>
                  <div>
                    <div className="font-bold text-[16px]">{rider.name || 'Your rider'}</div>
                    {rider.phone && <div className="text-[12.5px] text-ink-3">{rider.phone}</div>}
                  </div>
                </div>
                {rider.phone && (
                  <a href={`tel:${rider.phone}`} className="mt-5 h-11 rounded-xl bg-tint text-primary border border-tint-2 font-extrabold text-[13px] inline-flex items-center justify-center gap-2 w-full"><Phone size={14} /> Call rider</a>
                )}
              </div>
            ) : (
              <div className="bg-white border border-line rounded-[24px] p-6 text-center text-ink-3 text-[13.5px]">
                {cancelled ? 'No rider — this order was not delivered.' : 'A rider will be assigned once your order is packed.'}
              </div>
            )}
          </aside>
        </div>
        )}
      </main>
    </Shell>
  );
}
