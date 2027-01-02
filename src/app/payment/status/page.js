'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, Clock, RefreshCw, Smartphone, XCircle } from 'lucide-react';
import Shell from '@/components/Shell';
import { useAppDispatch } from '@/redux/hooks';
import { clearCart } from '@/redux/slices/cartSlice';
import { useActiveOrder } from '@/lib/activeOrderContext';
import { checkPaymentStatus, createPaymentOrder, REFUND_ETA } from '@/lib/orders';
import { friendlyMessage } from '@/lib/friendlyError';
import { appReturnUrl, isAppPayment } from '@/lib/appPayment';

const POLL_MS = 2500;
const MAX_TRIES = 16; // ~40s, then stop spinning and say so honestly

const PRIMARY_BTN = 'btn-shadow h-[52px] px-6 rounded-[13px] bg-primary text-white! font-extrabold inline-flex items-center justify-center disabled:opacity-60';
const PLAIN_BTN = 'h-[52px] px-6 rounded-[13px] border-[1.5px] border-line bg-white font-bold inline-flex items-center justify-center';

export default function PaymentStatusPage() {
  return (
    <Suspense fallback={null}>
      <Chooser />
    </Suspense>
  );
}

function Chooser() {
  const sp = useSearchParams();
  const txnId = sp.get('txnId');
  const orderId = sp.get('orderId');
  // Read after mounting: the browser's storage isn't there while the page is prerendered.
  const [fromApp, setFromApp] = useState(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setFromApp(Boolean(orderId) && isAppPayment(txnId)); }, [orderId, txnId]);
  if (fromApp === null) return null;
  return fromApp ? <BackToApp orderId={orderId} txnId={txnId} /> : <Inner />;
}

/** The app knows the result; this browser isn't signed in, so it must not guess one. */
function BackToApp({ orderId, txnId }) {
  const href = appReturnUrl(orderId, txnId);
  useEffect(() => { window.location.href = href; }, [href]);
  return (
    <main className="max-w-[640px] mx-auto px-4 py-20 text-center">
      <Panel
        icon={<Smartphone size={34} />}
        tone="bg-tint text-primary"
        title="Go back to the app"
        actions={<a href={href} className={PRIMARY_BTN}>Open Khetan Mart app</a>}
      >
        Your payment result and your order are in the Khetan Mart app. You can close this page.
      </Panel>
    </main>
  );
}

function Inner() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { refresh: refreshActiveOrder } = useActiveOrder();
  const sp = useSearchParams();
  const txnId = sp.get('txnId');
  const orderId = sp.get('orderId');

  // pending | paid | failed | refunded | unknown. "unknown" is NOT a failure: the
  // money may well have been taken, so it must never invite a second payment.
  const [state, setState] = useState(txnId ? 'pending' : 'unknown');
  const [round, setRound] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!txnId) return undefined;
    let cancelled = false;
    let timer;
    let tries = 0;
    async function poll() {
      let status = 'pending';
      try { status = (await checkPaymentStatus(txnId))?.status || 'pending'; } catch { /* keep polling */ }
      if (cancelled) return;
      if (status !== 'pending') { setState(status); return; }
      tries += 1;
      if (tries >= MAX_TRIES) { setState('unknown'); return; }
      timer = setTimeout(poll, POLL_MS);
    }
    poll();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [txnId, round]);

  useEffect(() => {
    if (state !== 'paid') return undefined;
    // The cart is kept until now so an abandoned payment doesn't lose it.
    dispatch(clearCart());
    refreshActiveOrder();
    const t = setTimeout(() => router.replace(orderId ? `/track/${orderId}` : '/orders'), 1500);
    return () => clearTimeout(t);
  }, [state, orderId, router, dispatch, refreshActiveOrder]);

  const checkAgain = () => { setState('pending'); setRound((r) => r + 1); };

  const payAgain = useCallback(async () => {
    setRetrying(true); setErr('');
    try {
      const res = await createPaymentOrder(orderId);
      if (res?.paymentUrl) { window.location.href = res.paymentUrl; return; }
      // It turned out to be paid already — show that payment instead.
      router.replace(`/payment/status?${new URLSearchParams({ orderId, txnId: res.merchantTransactionId })}`);
      setState('pending'); setRound((r) => r + 1);
    } catch (e) { setErr(friendlyMessage(e)); }
    setRetrying(false);
  }, [orderId, router]);

  return (
    <Shell>
      <main className="max-w-[640px] mx-auto px-4 py-20 text-center">
        {state === 'pending' && (
          <Panel icon={<RefreshCw size={32} />} tone="bg-tint text-primary animate-spin" title="Confirming payment…">
            Hang on while we verify with PhonePe. Please don&apos;t close this page.
          </Panel>
        )}
        {state === 'paid' && (
          <Panel icon={<Check size={36} strokeWidth={3} />} tone="bg-primary text-white!" title="Payment received!">
            Taking you to your order…
          </Panel>
        )}
        {state === 'failed' && (
          <Panel
            icon={<XCircle size={36} />}
            tone="bg-accent text-white"
            title="Payment didn't go through"
            actions={(
              <>
                {orderId && <button type="button" onClick={payAgain} disabled={retrying} className={PRIMARY_BTN}>{retrying ? 'Opening PhonePe…' : 'Try again'}</button>}
                <Link href="/checkout" className={PLAIN_BTN}>Change payment method</Link>
              </>
            )}
          >
            Your order hasn&apos;t been placed. If any money left your account, your bank will return it automatically.
          </Panel>
        )}
        {state === 'refunded' && (
          <Panel
            icon={<RefreshCw size={32} />}
            tone="bg-tint text-primary"
            title="Your payment is being refunded"
            actions={(
              <>
                <Link href="/checkout" className={PRIMARY_BTN}>Order again</Link>
                <Link href="/orders" className={PLAIN_BTN}>View my orders</Link>
              </>
            )}
          >
            We received your payment but couldn&apos;t complete this order, so the full amount will be back with you {REFUND_ETA}.
          </Panel>
        )}
        {state === 'unknown' && (
          <Panel
            icon={<Clock size={34} />}
            tone="bg-tint text-primary"
            title="We're still checking"
            actions={(
              <>
                {txnId && <button type="button" onClick={checkAgain} className={PRIMARY_BTN}>Check again</button>}
                <Link href="/orders" className={PLAIN_BTN}>View my orders</Link>
              </>
            )}
          >
            Your payment isn&apos;t confirmed yet. If you have already paid, please don&apos;t pay again — your order will update by itself.
          </Panel>
        )}
        {err && <p className="text-red-600 text-[13px] mt-4">{err}</p>}
      </main>
    </Shell>
  );
}

function Panel({ icon, tone, title, children, actions }) {
  return (
    <>
      <span className={`w-20 h-20 rounded-full grid place-items-center mx-auto mb-5 ${tone}`}>{icon}</span>
      <h1 className="font-serif font-semibold text-[32px]">{title}</h1>
      <p className="text-ink-3 mt-2">{children}</p>
      {actions && <div className="mt-6 flex flex-wrap gap-3 justify-center">{actions}</div>}
    </>
  );
}
