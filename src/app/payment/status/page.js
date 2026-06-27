'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, RefreshCw, XCircle } from 'lucide-react';
import Shell from '@/components/Shell';
import { api } from '@/lib/api';

export default function PaymentStatusPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}

function Inner() {
  const router = useRouter();
  const sp = useSearchParams();
  const txnId = sp.get('txnId') || sp.get('merchantTransactionId');
  const [state, setState] = useState('pending'); // pending | success | failed
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!txnId) { setState('failed'); return; }
    let cancelled = false;
    let attempt = 0;
    async function poll() {
      try {
        const res = await api.get(`/api/payments/status/${txnId}`);
        if (cancelled) return;
        const s = (res?.status || '').toLowerCase();
        if (s === 'success' || s === 'paid') { setState('success'); return; }
        if (s === 'failed' || s === 'cancelled') { setState('failed'); return; }
      } catch {}
      attempt += 1; setTries(attempt);
      if (attempt >= 8) { setState('failed'); return; }
      setTimeout(poll, 2000);
    }
    poll();
    return () => { cancelled = true; };
  }, [txnId]);

  useEffect(() => {
    if (state === 'success') {
      const oid = sp.get('orderId') || '';
      const tot = sp.get('total') || '';
      const t = setTimeout(
        () => router.push(`/order-success?orderId=${oid}${tot ? `&total=${tot}` : ''}`),
        1500,
      );
      return () => clearTimeout(t);
    }
  }, [state, router, sp]);

  return (
    <Shell>
      <main className="max-w-[640px] mx-auto px-4 py-20 text-center">
        {state === 'pending' && (
          <>
            <span className="w-20 h-20 rounded-full bg-tint text-primary grid place-items-center mx-auto mb-5 animate-spin">
              <RefreshCw size={32} />
            </span>
            <h1 className="font-serif font-semibold text-[32px]">Confirming payment…</h1>
            <p className="text-ink-3 mt-2">Hang on while we verify with PhonePe. Attempt {tries + 1} of 8.</p>
          </>
        )}
        {state === 'success' && (
          <>
            <span className="w-20 h-20 rounded-full bg-primary text-white! grid place-items-center mx-auto mb-5"><Check size={36} strokeWidth={3} /></span>
            <h1 className="font-serif font-semibold text-[32px]">Payment received!</h1>
            <p className="text-ink-3 mt-2">Taking you to your order…</p>
          </>
        )}
        {state === 'failed' && (
          <>
            <span className="w-20 h-20 rounded-full bg-accent text-white grid place-items-center mx-auto mb-5"><XCircle size={36} /></span>
            <h1 className="font-serif font-semibold text-[32px]">Payment didn't go through</h1>
            <p className="text-ink-3 mt-2">No money has been charged. Try again or pick a different method.</p>
            <div className="mt-6 flex gap-3 justify-center">
              <Link href="/checkout" className="btn-shadow h-[52px] px-6 rounded-[13px] bg-primary text-white! font-extrabold inline-flex items-center justify-center">Try again</Link>
              <Link href="/help-support" className="h-[52px] px-6 rounded-[13px] border-[1.5px] border-line bg-white font-bold inline-flex items-center justify-center">Contact support</Link>
            </div>
          </>
        )}
      </main>
    </Shell>
  );
}
