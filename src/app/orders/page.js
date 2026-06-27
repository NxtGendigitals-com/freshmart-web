'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Clock, Package, Truck, XCircle } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import { getOrders } from '@/lib/orders';

// Maps the backend ORDER_STATUS enum to a customer-facing badge.
const STATUS = {
  stock_check:         { ic: <Clock size={14} />,        label: 'Processing',          color: 'text-[#B8530E] bg-[#FFF1E5]' },
  awaiting_payment:    { ic: <Clock size={14} />,        label: 'Awaiting payment',    color: 'text-[#B8530E] bg-[#FFF1E5]' },
  confirmed:           { ic: <Truck size={14} />,        label: 'On the way',          color: 'text-[#1565C0] bg-[#E5F0FA]' },
  partially_delivered: { ic: <Truck size={14} />,        label: 'Partially delivered', color: 'text-[#1565C0] bg-[#E5F0FA]' },
  delivered:           { ic: <CheckCircle2 size={14} />, label: 'Delivered',           color: 'text-primary bg-tint' },
  failed:              { ic: <XCircle size={14} />,      label: 'Failed',              color: 'text-accent bg-[#FFEBE6]' },
  cancelled:           { ic: <XCircle size={14} />,      label: 'Cancelled',           color: 'text-accent bg-[#FFEBE6]' },
};

function formatDate(s) {
  if (!s) return '';
  try {
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return s;
    return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  } catch { return s; }
}

export default function OrdersPage() {
  const [tab, setTab] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getOrders();
        if (!cancelled) setOrders(Array.isArray(data) ? data : (data?.orders || []));
      } catch { if (!cancelled) setOrders([]); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = orders.filter((o) =>
    tab === 'all'
      ? true
      : tab === 'active'
      ? !['delivered', 'cancelled', 'failed'].includes(o.status)
      : tab === 'cancelled'
      ? o.status === 'cancelled' || o.status === 'failed'
      : o.status === tab,
  );

  return (
    <Shell>
      <main className="max-w-[1100px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader eyebrow="Your orders" title="Track every basket." sub="Every order since you joined — track active deliveries and reorder favourites." />

        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
          {[['all','All'],['active','Active'],['delivered','Delivered'],['cancelled','Cancelled']].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`h-10 px-4 rounded-full text-[13px] font-bold border ${tab === k ? 'bg-primary text-white! border-primary' : 'bg-white text-ink-2 border-line hover:bg-line-2'}`}>{l}</button>
          ))}
        </div>

        {loading ? (
          <p className="text-[13.5px] text-ink-3">Loading your orders…</p>
        ) : (
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="bg-white border border-line rounded-[20px] p-10 text-center text-ink-3">No orders here yet.</div>
            ) : filtered.map((o) => {
              const s = STATUS[o.status] || STATUS.stock_check;
              const id = o._id || o.id;
              const total = o.totalAmount ?? o.total ?? 0;
              const items = Array.isArray(o.items) ? o.items.length : (o.itemCount ?? 0);
              return (
                <Link key={id} href={`/orders/${id}`} className="block bg-white border border-line rounded-[18px] p-5 hover:border-ink-4 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-tint text-primary grid place-items-center"><Package size={22} /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-bold text-[15px]">{id}</span>
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide uppercase px-2 py-0.5 rounded-md ${s.color}`}>{s.ic} {s.label}</span>
                        {o.eta && <span className="text-[11.5px] text-ink-3">ETA <b className="text-ink">{o.eta}</b></span>}
                      </div>
                      <div className="text-[12.5px] text-ink-3 mt-1">{formatDate(o.createdAt)} · {items} items · ₹{total}</div>
                    </div>
                    <ChevronRight size={18} className="text-ink-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </Shell>
  );
}
