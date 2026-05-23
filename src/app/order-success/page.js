'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Clock, Package, Truck } from 'lucide-react';
import Shell from '@/components/Shell';

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}

function Inner() {
  const sp = useSearchParams();
  const orderId = sp.get('orderId') || 'OD-2418';
  const total = sp.get('total') || '486';
  const eta = sp.get('eta') || '10 min';

  return (
    <Shell>
      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-16">
        <div className="bg-white border border-line rounded-[28px] p-10 text-center overflow-hidden relative">
          <span className="w-20 h-20 rounded-full bg-primary text-white! grid place-items-center mx-auto mb-5 btn-shadow"><Check size={36} strokeWidth={3} /></span>
          <h1 className="font-serif font-semibold text-[36px] tracking-tight">Order placed!</h1>
          <p className="text-ink-3 mt-2">We've sent the order to the nearest vendor. Your rider is on the way.</p>

          <div className="grid grid-cols-3 gap-2 mt-7 max-w-[440px] mx-auto">
            <Stat ic={<Package size={18} />} label="Order" v={`#${orderId}`} />
            <Stat ic={<Clock size={18} />}   label="ETA"   v={eta} />
            <Stat ic={<Truck size={18} />}   label="Total" v={`₹${total}`} />
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href={`/track/${orderId}`} className="btn-shadow h-[52px] px-6 rounded-[13px] bg-primary text-white! font-extrabold inline-flex items-center justify-center gap-2.5">
              Track live <ArrowRight size={16} strokeWidth={2.6} />
            </Link>
            <Link href={`/orders/${orderId}`} className="h-[52px] px-6 rounded-[13px] border-[1.5px] border-line bg-white font-bold inline-flex items-center justify-center">View order</Link>
            <Link href="/" className="h-[52px] px-6 rounded-[13px] text-primary font-bold inline-flex items-center justify-center">Keep shopping</Link>
          </div>
        </div>
      </main>
    </Shell>
  );
}

function Stat({ ic, label, v }) {
  return (
    <div className="bg-cream border border-cream-2 rounded-[14px] p-3.5">
      <div className="w-8 h-8 rounded-lg bg-white grid place-items-center text-primary mx-auto">{ic}</div>
      <div className="text-[10.5px] tracking-widest uppercase font-extrabold text-ink-3 mt-1.5">{label}</div>
      <div className="font-serif font-bold text-[18px] tracking-tight mt-0.5">{v}</div>
    </div>
  );
}
