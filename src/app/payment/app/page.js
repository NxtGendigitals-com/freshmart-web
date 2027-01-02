'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { isPhonePeUrl, rememberAppPayment } from '@/lib/appPayment';

/** Opened by the mobile app: /payment/app#orderId=…&txnId=…&to=<PhonePe checkout URL> */
export default function AppPaymentPage() {
  const [bad, setBad] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    const to = p.get('to');
    const txnId = p.get('txnId');
    if (!txnId || !isPhonePeUrl(to)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the hash only exists in the browser
      setBad(true);
      return;
    }
    rememberAppPayment(txnId);
    window.location.replace(to);
  }, []);

  return (
    <main className="max-w-[520px] mx-auto px-6 py-28 text-center">
      {!bad && (
        <span className="w-20 h-20 rounded-full grid place-items-center mx-auto mb-5 bg-tint text-primary animate-spin">
          <RefreshCw size={32} />
        </span>
      )}
      <h1 className="font-serif font-semibold text-[28px]">{bad ? 'This payment link isn’t valid' : 'Opening PhonePe…'}</h1>
      <p className="text-ink-3 mt-2">
        {bad ? 'Please go back to the Khetan Mart app and try the payment again.' : 'Taking you to the secure payment page for your Khetan Mart order.'}
      </p>
    </main>
  );
}
