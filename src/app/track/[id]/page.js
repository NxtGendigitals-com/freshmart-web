'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import Shell from '@/components/Shell';
import { getOrder } from '@/lib/orders';
import { getSocket, disconnectSocket } from '@/lib/socket';

const FALLBACK_STEPS = [
  { l: 'Picked up',   d: 'Sector 18 dark store · 9:58 AM', done: true },
  { l: 'On the way',  d: 'Heading to your address · ETA 8 min', done: true },
  { l: 'Delivered',   d: 'Awaiting handoff', done: false },
];

export default function TrackPage({ params }) {
  const { id } = use(params);
  const [order, setOrder] = useState(null);
  const [live, setLive] = useState({ eta: '8 min', distance: '1.2 km', status: 'on_the_way' });

  // Initial order fetch
  useEffect(() => {
    let cancelled = false;
    getOrder(id).then((o) => { if (!cancelled) setOrder(o); }).catch(() => {});
    return () => { cancelled = true; };
  }, [id]);

  // Subscribe to live updates over socket.io
  useEffect(() => {
    const socket = getSocket();
    // Backend listens for `join:order` / `leave:order`.
    socket.emit('join:order', { orderId: id });

    const onLocation = ({ orderId, eta, distance, lat, lng, status }) => {
      if (orderId !== id) return;
      setLive((s) => ({ ...s, eta: eta || s.eta, distance: distance || s.distance, lat, lng, status: status || s.status }));
    };
    const onStatus = ({ orderId, status }) => {
      if (orderId !== id) return;
      setLive((s) => ({ ...s, status }));
    };

    socket.on('rider:location', onLocation);
    socket.on('order:status', onStatus);

    return () => {
      socket.off('rider:location', onLocation);
      socket.off('order:status', onStatus);
      socket.emit('leave:order', { orderId: id });
      // Keep the socket connected for other pages; don't disconnect aggressively.
    };
  }, [id]);

  const rider = order?.rider || { name: 'Anil S.', vehicle: 'DL-3C-2233', rating: '4.92' };
  const steps = order?.timeline?.length ? order.timeline : FALLBACK_STEPS;

  return (
    <Shell>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <Link href={`/orders/${id}`} className="text-[13px] text-ink-3 hover:text-primary">← Order {id}</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-2">Live tracking</h1>

        <div className="mt-6 grid lg:grid-cols-[1.5fr_1fr] gap-6">
          <div className="rounded-[24px] overflow-hidden border border-line bg-linear-to-br from-tint to-cream relative aspect-[16/10]">
            <div className="absolute inset-0 grid place-items-center text-ink-3 text-[14px]">
              <div className="text-center">
                <MapPin size={48} className="text-primary mx-auto mb-2" />
                <p className="font-semibold">Live map placeholder</p>
                <p className="text-[12.5px]">Google Maps wiring + socket events ready</p>
                {live.lat && live.lng && (
                  <p className="text-[12px] mt-2 font-mono text-ink-2">📍 {live.lat.toFixed(4)}, {live.lng.toFixed(4)}</p>
                )}
              </div>
            </div>
            <div className="absolute bottom-5 left-5 bg-white rounded-2xl border border-line p-4 shadow-xl max-w-xs">
              <div className="text-[11px] tracking-widest uppercase font-extrabold text-primary">Arriving in</div>
              <div className="font-serif font-bold text-[34px] tracking-tight leading-none my-1">{live.eta}</div>
              <div className="text-[12.5px] text-ink-3">Rider is {live.distance} away</div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="bg-primary-d text-white rounded-[24px] p-6 bg-hero-gradient">
              <div className="text-[11.5px] tracking-widest uppercase font-extrabold opacity-70">Your rider</div>
              <div className="flex items-center gap-3 mt-2.5">
                <span className="w-12 h-12 rounded-full bg-accent-warm text-primary-d grid place-items-center font-serif font-extrabold text-[18px]">{(rider.name || '?')[0]}</span>
                <div>
                  <div className="font-bold text-[16px]">{rider.name}</div>
                  <div className="text-[12.5px] opacity-85">{rider.vehicle}{rider.rating ? ` · ${rider.rating} ★` : ''}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-5">
                <a className="h-11 rounded-xl bg-white text-primary font-extrabold text-[13px] grid place-items-center inline-flex items-center justify-center gap-2"><Phone size={14} /> Call</a>
                <a className="h-11 rounded-xl border border-white/30 text-white font-extrabold text-[13px] grid place-items-center inline-flex items-center justify-center gap-2"><MessageCircle size={14} /> Chat</a>
              </div>
            </div>

            <div className="bg-white border border-line rounded-[24px] p-6">
              <h3 className="font-serif font-semibold text-[18px] mb-3 flex items-center gap-2"><Truck size={16} /> Delivery progress</h3>
              <ol className="space-y-3.5">
                {steps.map((s, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className={`w-3 h-3 rounded-full mt-1.5 ${s.done ? 'bg-primary' : 'bg-line border border-line'}`} />
                    <div><div className="font-bold text-[14px]">{s.l}</div><div className="text-[12.5px] text-ink-3">{s.d}</div></div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </main>
    </Shell>
  );
}
