'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Clock, Package, Truck, XCircle } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import { getOrders } from '@/lib/orders';

const FALLBACK = [
  { _id: 'OD-2418',  createdAt: 'Today, 9:42 AM',    status: 'on_the_way', items: [1,2,3,4],          total: 486, eta: '8 min' },
  { _id: 'OD-2401',  createdAt: 'Yesterday, 6:10 PM',status: 'delivered',  items: [1,2,3,4,5,6],      total: 720 },
  { _id: 'OD-2367',  createdAt: 'May 12, 2026',      status: 'delivered',  items: [1,2,3],            total: 312 },
  { _id: 'OD-2351',  createdAt: 'May 09, 2026',      status: 'cancelled',  items: [1,2],              total: 198 },
];

const STATUS = {
  pending:    { ic: <Clock size={14} />,        label: 'Pending',    color: 'text-[#B8530E] bg-[#FFF1E5]' },
  on_the_way: { ic: <Truck size={14} />,        label: 'On the way', color: 'text-[#1565C0] bg-[#E5F0FA]' },
  delivered:  { ic: <CheckCircle2 size={14} />, label: 'Delivered',  color: 'text-primary bg-tint' },
  cancelled:  { ic: <XCircle size={14} />,      label: 'Cancelled',  color: 'text-accent bg-[#FFEBE6]' },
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
        if (!cancelled) setOrders(Array.isArray(data) ? data : (data?.orders || FALLBACK));
      } catch { if (!cancelled) setOrders(FALLBACK); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = orders.filter((o) =>
    tab === 'all'
      ? true
      : tab === 'active'
      ? o.status !== 'delivered' && o.status !== 'cancelled'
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
              const s = STATUS[o.status] || STATUS.pending;
              const id = o._id || o.id;
              const total = o.total ?? o.amount ?? 0;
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
