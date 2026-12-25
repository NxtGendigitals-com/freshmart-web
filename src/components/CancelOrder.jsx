'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { cancelOrder, REFUND_ETA } from '@/lib/orders';
import { friendlyMessage } from '@/lib/friendlyError';

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Cancel button with its countdown. Whether it shows at all is the server's call
 * (`order.cancel`): any time until a store accepts, then 60 seconds. The countdown runs
 * on the server's "seconds left", so a wrong clock on the phone doesn't matter.
 */
export default function CancelOrder({ order, onChange, className = '' }) {
  const cancel = order?.cancel;
  const [left, setLeft] = useState(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!cancel?.allowed || cancel.secondsLeft == null) return undefined;
    const endsAt = Date.now() + cancel.secondsLeft * 1000;
    const tick = () => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    const first = setTimeout(tick, 0);
    const iv = setInterval(tick, 500);
    return () => { clearTimeout(first); clearInterval(iv); };
  }, [cancel]);

  if (!cancel?.allowed) return err ? <p className="text-[12.5px] text-accent">{err}</p> : null;
  const seconds = cancel.secondsLeft == null ? null : left ?? cancel.secondsLeft;
  if (seconds === 0) return null;

  const paid = order.paymentMethod === 'upi' && order.paymentStatus === 'paid';

  async function confirmCancel() {
    setBusy(true); setErr('');
    try { await cancelOrder(order._id, 'customer_cancelled'); }
    catch (e) { setErr(friendlyMessage(e, 'Could not cancel. Please try again.')); }
    await onChange?.();
    setBusy(false); setAsking(false);
  }

  return (
    <div className={`bg-white border border-line rounded-[24px] p-6 text-left ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-serif font-semibold text-[18px]">Changed your mind?</h3>
          <p className="text-[12.5px] text-ink-3 mt-0.5">
            {seconds == null
              ? 'You can cancel for free until a store accepts, and for 60 seconds after that.'
              : 'A store has accepted your order. You can still cancel for free.'}
          </p>
        </div>
        {seconds != null && (
          <span role="timer" className="font-serif font-bold text-[28px] tabular-nums text-accent shrink-0">{clock(seconds)}</span>
        )}
      </div>

      {asking ? (
        <div className="mt-4">
          <p className="text-[13.5px] font-bold">
            Cancel this order?{paid ? ` ₹${order.totalAmount} will be refunded to you ${REFUND_ETA}.` : ''}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setAsking(false)} disabled={busy} className="h-11 rounded-xl border border-line bg-white font-bold text-[13px] disabled:opacity-60">Keep order</button>
            <button type="button" onClick={confirmCancel} disabled={busy} className="h-11 rounded-xl bg-accent text-white! font-extrabold text-[13px] disabled:opacity-60">{busy ? 'Cancelling…' : 'Yes, cancel'}</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => { setErr(''); setAsking(true); }} className="mt-4 w-full h-11 rounded-xl border border-[#FCD0C5] bg-[#FFEBE6] text-accent font-bold text-[13px] inline-flex items-center justify-center gap-2 hover:bg-[#FFD8CC]">
          <X size={14} strokeWidth={2.6} /> Cancel order
        </button>
      )}
      {err && <p className="text-[12.5px] text-accent mt-2">{err}</p>}
    </div>
  );
}

/** What happens to the money of a cancelled online order. */
export function RefundNote({ order }) {
  if (order?.paymentMethod !== 'upi' || !['cancelled', 'failed'].includes(order.status)) return null;
  // 'refunded' is set once we have sent the money; the bank then takes a while to credit it.
  const accepted = order.paymentStatus === 'refunded';
  if (!accepted && order.paymentStatus !== 'paid') return null;
  return (
    <div className="mt-3 rounded-xl bg-white border border-line px-4 py-3 text-left">
      <p className={`text-[13.5px] font-bold ${accepted ? 'text-primary' : 'text-ink'}`}>
        {accepted ? 'Refund request accepted' : 'Refund requested'}
      </p>
      <p className="mt-0.5 text-[13px] font-normal text-ink-2">
        {accepted
          ? `We have sent ₹${order.totalAmount} to your original payment method. You will receive it ${REFUND_ETA}.`
          : `₹${order.totalAmount} will be refunded to your original payment method ${REFUND_ETA}.`}
      </p>
    </div>
  );
}
