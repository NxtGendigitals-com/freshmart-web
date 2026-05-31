import Link from 'next/link';
import { Check, MapPin, Package, Phone, Receipt, Star, Truck } from 'lucide-react';
import Shell from '@/components/Shell';
import { getOrder } from '@/lib/orders';
import { productImageFor } from '@/lib/categoryAssets';
import CancelOrderButton from './CancelOrderButton';

const FALLBACK_STEPS = [
  { k: 'placed',    l: 'Order placed',     d: 'Today, 9:42 AM', done: true },
  { k: 'accepted',  l: 'Vendor accepted',  d: '9:44 AM',        done: true },
  { k: 'packed',    l: 'Packed & ready',   d: '9:51 AM',        done: true },
  { k: 'on_way',    l: 'On the way',       d: '9:58 AM',        done: true, active: true },
  { k: 'delivered', l: 'Delivered',        d: 'Est. 10:07 AM',  done: false },
];

const FALLBACK_ITEMS = [
  { em: '🥭', n: 'Alphonso mango (12 pcs)', p: 449, q: 1 },
  { em: '🥬', n: 'Baby spinach 200 g',      p:  45, q: 1 },
  { em: '🥛', n: 'Farm milk 1 L',            p:  68, q: 1 },
];

function fmt(s) {
  if (!s) return '';
  try { const d = new Date(s); return Number.isNaN(d.getTime()) ? s : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); }
  catch { return s; }
}

export default async function OrderDetailPage({ params }) {
  const { id } = await params;

  let order = null;
  try { order = await getOrder(id); } catch {}

  const items = (order?.items?.length ? order.items.map((it) => ({
    em: it.em || '🛒',
    n: it.name || it.productName || 'Item',
    p: it.price ?? it.sellingPrice ?? 0,
    q: it.qty ?? it.quantity ?? 1,
    coverImage: it.coverImage,
    images: it.images,
    category: it.category,
  })) : FALLBACK_ITEMS);

  const subtotal = items.reduce((n, i) => n + i.p * i.q, 0);
  const total    = order?.total ?? subtotal;
  const placed   = fmt(order?.createdAt) || '—';
  const rider    = order?.rider || null;
  const address  = order?.address || null;
  const steps    = order?.timeline?.length ? order.timeline : (order ? [] : FALLBACK_STEPS);

  return (
    <Shell>
      <main className="max-w-[1100px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <Link href="/orders" className="text-[13px] text-ink-3 hover:text-primary">← All orders</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-3">Order {order?._id || id}</h1>
        <p className="text-ink-3 mt-1">Placed {placed}</p>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 mt-8">
          <div className="space-y-5">
            <div className="bg-white border border-line rounded-[24px] p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif font-semibold text-[22px]">Live status</h2>
                <Link href={`/track/${order?._id || id}`} className="text-[13px] font-bold text-primary inline-flex items-center gap-1.5"><Truck size={14} /> Track live</Link>
              </div>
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
              <h2 className="font-serif font-semibold text-[20px] mb-3">{items.length} items</h2>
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
                      <div className="font-serif font-bold text-[16px]">₹{i.p * i.q}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="space-y-5 h-fit sticky top-24">
            <div className="bg-white border border-line rounded-[24px] p-6">
              <h3 className="font-serif font-semibold text-[18px] mb-3 flex items-center gap-2"><Receipt size={16} /> Bill</h3>
              <div className="space-y-2 text-[14px]">
                <Row k="Subtotal" v={`₹${subtotal}`} />
                <Row k="Delivery" v={<span className="text-primary font-bold">FREE</span>} />
                <div className="border-t border-line pt-3 flex justify-between"><span className="font-bold">Total</span><span className="font-serif font-bold text-[22px]">₹{total}</span></div>
              </div>
            </div>

            {address && (
              <div className="bg-white border border-line rounded-[24px] p-6">
                <h3 className="font-serif font-semibold text-[18px] mb-3 flex items-center gap-2"><MapPin size={16} /> Delivering to</h3>
                <p className="text-[13.5px] text-ink-2">{address.line1}</p>
                <p className="text-[12.5px] text-ink-3">{[address.city, address.pin].filter(Boolean).join(' — ')}</p>
              </div>
            )}

            <div className="bg-white border border-line rounded-[24px] p-6 space-y-2.5">
              <h3 className="font-serif font-semibold text-[18px] mb-1 flex items-center gap-2"><Package size={16} /> Actions</h3>
              <Link href={`/orders/${id}/rate`} className="w-full h-11 rounded-xl bg-tint text-primary font-extrabold text-[13px] grid place-items-center inline-flex items-center justify-center gap-2"><Star size={14} /> Rate this order</Link>
              <Link href="/help-support/new" className="w-full h-11 rounded-xl border border-line bg-white font-bold text-[13px] grid place-items-center">Open a support ticket</Link>
              {order?.status && !['delivered', 'cancelled'].includes(order.status) && (
                <CancelOrderButton orderId={order?._id || id} />
              )}
            </div>
          </aside>
        </div>
      </main>
    </Shell>
  );
}

function Row({ k, v }) { return <div className="flex justify-between"><span className="text-ink-3">{k}</span><span className="font-semibold">{v}</span></div>; }
