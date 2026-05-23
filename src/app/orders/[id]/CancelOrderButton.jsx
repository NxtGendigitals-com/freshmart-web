'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { cancelOrder } from '@/lib/orders';

export default function CancelOrderButton({ orderId }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function onClick() {
    if (!confirm('Cancel this order? You can re-place it later.')) return;
    setBusy(true); setErr('');
    try {
      await cancelOrder(orderId, 'Customer requested');
      router.refresh();
    } catch (e) { setErr(e.message || 'Could not cancel'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <button
        onClick={onClick}
        disabled={busy}
        className="w-full h-11 rounded-xl border border-[#FCD0C5] bg-[#FFEBE6] text-accent font-bold text-[13px] grid place-items-center inline-flex items-center justify-center gap-2 hover:bg-[#FFD8CC] disabled:opacity-60"
      >
        <X size={14} strokeWidth={2.6} /> {busy ? 'Cancelling…' : 'Cancel order'}
      </button>
      {err && <p className="text-[12px] text-accent mt-2">{err}</p>}
    </>
  );
}
