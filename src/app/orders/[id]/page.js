'use client';

import { use } from 'react';
import Link from 'next/link';
import { Check, MapPin, Package, Phone, Receipt, Star, Truck } from 'lucide-react';
import Shell from '@/components/Shell';
import CancelOrder, { RefundNote } from '@/components/CancelOrder';
import { useLiveOrder } from '@/lib/useLiveOrder';
import { STEP_DEFS, stepProgress } from '@/lib/orderStatus';
import { productImageFor } from '@/lib/categoryAssets';
import ReorderButton from './ReorderButton';
import DeliveryOtp from './DeliveryOtp';
import { cancelReasonText } from '@/lib/friendlyError';

function fmt(s) {
  if (!s) return '';
  try { const d = new Date(s); return Number.isNaN(d.getTime()) ? s : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); }
  catch { return s; }
}

// Customer-facing timeline from the shared status derivation (same logic the app
// uses), so granularity matches everywhere. Backend has no per-step timestamps.
function buildSteps(order) {
  if (!order || ['cancelled', 'failed'].includes(order.status)) return [];
  const progress = stepProgress(order);
  return STEP_DEFS.map((d, i) => ({
    ...d,
    done: i < progress || progress === 3,
    active: i === progress && progress < 3,
    d: i === 0 ? fmt(order.createdAt) : '',
  }));
}

// Rendered in the browser: the sign-in lives in localStorage, so a server render can
// never load anyone's order.
export default function OrderDetailPage({ params }) {
  const { id } = use(params);
  const { order, loaded, refresh } = useLiveOrder(id);

  if (!loaded) {
    return (
      <Shell>
        <main className="max-w-[1100px] mx-auto px-4 sm:px-8 py-24">
          <span aria-label="Loading order" className="w-12 h-12 rounded-full border-4 border-tint border-t-primary animate-spin mx-auto block" />
        </main>
      </Shell>
    );
  }

  // Honest not-found state — no fabricated order.
  if (!order) {
    return (
      <Shell>
        <main className="max-w-[1100px] mx-auto px-4 sm:px-8 py-16">
          <Link href="/orders" className="text-[13px] text-ink-3 hover:text-primary">← All orders</Link>
          <div className="mt-6 bg-white border border-line rounded-[24px] p-12 text-center">
            <Package size={40} className="text-ink-4 mx-auto mb-3" strokeWidth={1.5} />
            <h1 className="font-serif font-semibold text-[24px] tracking-tight">Order not found</h1>
            <p className="text-ink-3 mt-2">We couldn&apos;t find this order, or it isn&apos;t on your account.</p>
            <Link href="/orders" className="inline-block mt-5 text-primary font-bold">View all orders →</Link>
          </div>
        </main>
      </Shell>
    );
  }

  const items = (order.items || []).map((it) => ({
    productId: (typeof it.productId === 'object' ? it.productId?._id : it.productId) || null,
    n: it.name || it.productId?.name || 'Item',
    p: it.sellingPrice ?? it.price ?? 0,
    q: it.quantity ?? it.qty ?? 1,
    coverImage: it.coverImage || it.productId?.image || null,
    category: it.category,
  }));
  // Shape the items for the reorder button (cart payload keys).
  const reorderItems = items
    .filter((i) => i.productId)
    .map((i) => ({ productId: i.productId, name: i.n, price: i.p, qty: i.q, coverImage: i.coverImage, category: i.category }));

  const money     = (n) => Math.round(n * 100) / 100;
  const subtotal  = money(items.reduce((n, i) => n + i.p * i.q, 0));
  const total     = order.totalAmount ?? order.total ?? subtotal;
  const delivery  = Math.max(0, money(total - subtotal));
  const placed    = fmt(order.createdAt) || '—';
  const cancelled = ['cancelled', 'failed'].includes(order.status);

  // Rider comes off whichever sub-order has one assigned (populated name/phone).
  const riderDoc = (order.subOrders || []).map((so) => so.riderId).find(Boolean);
  const rider    = riderDoc ? { name: riderDoc.name, phone: riderDoc.phone } : null;
  const address  = order.deliveryAddress || null;
  const steps    = buildSteps(order);

  return (
    <Shell>
      <main className="max-w-[1100px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <Link href="/orders" className="text-[13px] text-ink-3 hover:text-primary">← All orders</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-3">Order #{(order._id || id).slice(-6).toUpperCase()}</h1>
        <p className="text-ink-3 mt-1">Placed {placed}</p>

        {/* First on the page: there may be only seconds left to use it. */}
        <CancelOrder order={order} onChange={refresh} className="mt-6" />

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 mt-8">
          <div className="space-y-5">
            <div className="bg-white border border-line rounded-[24px] p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif font-semibold text-[22px]">Live status</h2>
                {!cancelled && (
                  <Link href={`/track/${order._id || id}`} className="text-[13px] font-bold text-primary inline-flex items-center gap-1.5"><Truck size={14} /> Track live</Link>
                )}
              </div>
              {cancelled && (
                <div className="bg-[#FFEBE6] text-accent rounded-[14px] px-4 py-3 text-[13.5px] font-semibold">
                  This order was {order.status === 'failed' ? 'not completed' : 'cancelled'}.
                  {cancelReasonText(order.cancelReason) && ` ${cancelReasonText(order.cancelReason)}`}
                  <RefundNote order={order} />
                </div>
              )}
              <ol className="space-y-4">
                {steps.map((s, i) => (
                  <li key={s.k || i} className="flex items-start gap-3.5">
                    <div className="flex flex-col items-center">
                      <span className={`w-6 h-6 rounded-full grid place-items-center ${s.done ? 'bg-primary text-white!' : 'bg-line-2 text-ink-4'}`}>{s.done ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
                      {i < steps.length - 1 && <span className={`w-px flex-1 mt-1 mb-1 ${steps[i + 1]?.done ? 'bg-primary' : 'bg-line'}`} style={{ minHeight: 24 }} />}
                    </div>
                    <div className="-mt-0.5">
                      <div className={`font-bold text-[14px] ${s.active ? 'text-primary' : ''}`}>{s.l}</div>
                      <div className="text-[12.5px] text-ink-3">{s.d}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {rider ? (
              <div className="bg-white border border-line rounded-[24px] p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-tint text-primary grid place-items-center"><Truck size={22} /></div>
                <div className="flex-1">
                  <div className="text-[11.5px] tracking-wider uppercase font-extrabold text-ink-3">Your rider</div>
                  <div className="font-bold text-[15px]">{rider.name}{rider.vehicle ? ` · ${rider.vehicle}` : ''}</div>
                </div>
                {rider.phone && <a href={`tel:${rider.phone}`} className="h-10 px-4 rounded-xl bg-tint text-primary border border-tint-2 font-extrabold text-[13px] inline-flex items-center gap-2"><Phone size={14} /> Call</a>}
              </div>
            ) : null}

            <div className="bg-white border border-line rounded-[24px] p-6">
              <h2 className="font-serif font-semibold text-[20px] mb-3">{items.length} {items.length === 1 ? 'item' : 'items'}</h2>
              <div className="divide-y divide-line">
                {items.map((i, idx) => {
                  const img = productImageFor(i);
                  return (
                    <div key={idx} className="py-3.5 flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl overflow-hidden grid place-items-center shrink-0" style={{ backgroundColor: img.bg }}>
                        {img.isReal
                          ? <img src={img.src} alt={i.n} loading="lazy" className="w-full h-full object-cover" />
                          : <img src={img.src} alt={i.category || ''} loading="lazy" className="w-3/5 h-auto object-contain" />}
                      </div>
                      <div className="flex-1 min-w-0"><div className="font-bold text-[14.5px] truncate">{i.n}</div><div className="text-[12.5px] text-ink-3">× {i.q}</div></div>
                      <div className="font-serif font-bold text-[16px]">₹{money(i.p * i.q)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="space-y-5 h-fit sticky top-24">
            {!cancelled && <DeliveryOtp orderId={order._id || id} />}

            <div className="bg-white border border-line rounded-[24px] p-6">
              <h3 className="font-serif font-semibold text-[18px] mb-3 flex items-center gap-2"><Receipt size={16} /> Bill</h3>
              <div className="space-y-2 text-[14px]">
                <Row k="Subtotal" v={`₹${subtotal}`} />
                <Row k="Delivery" v={delivery === 0 ? <span className="text-primary font-bold">FREE</span> : `₹${delivery}`} />
                <div className="border-t border-line pt-3 flex justify-between"><span className="font-bold">Total</span><span className="font-serif font-bold text-[22px]">₹{total}</span></div>
              </div>
            </div>

            {address && (
              <div className="bg-white border border-line rounded-[24px] p-6">
                <h3 className="font-serif font-semibold text-[18px] mb-3 flex items-center gap-2"><MapPin size={16} /> Delivering to</h3>
                {address.label && <p className="font-bold text-[13.5px] text-ink">{address.label}</p>}
                <p className="text-[12.5px] text-ink-3 mt-0.5">{address.fullAddress}</p>
              </div>
            )}

            <div className="bg-white border border-line rounded-[24px] p-6 space-y-2.5">
              <h3 className="font-serif font-semibold text-[18px] mb-1 flex items-center gap-2"><Package size={16} /> Actions</h3>
              {reorderItems.length > 0 && <ReorderButton items={reorderItems} />}
              <Link href={`/orders/${id}/rate`} className="w-full h-11 rounded-xl bg-tint text-primary font-extrabold text-[13px] grid place-items-center inline-flex items-center justify-center gap-2"><Star size={14} /> Rate this order</Link>
              <Link href="/help-support/new" className="w-full h-11 rounded-xl border border-line bg-white font-bold text-[13px] grid place-items-center">Open a support ticket</Link>
            </div>
          </aside>
        </div>
      </main>
    </Shell>
  );
}

function Row({ k, v }) { return <div className="flex justify-between"><span className="text-ink-3">{k}</span><span className="font-semibold">{v}</span></div>; }
