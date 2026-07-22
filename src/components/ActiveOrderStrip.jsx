'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Package, X } from 'lucide-react';
import { useActiveOrder } from '@/lib/activeOrderContext';
import { deriveStatus, orderStatusLabel } from '@/lib/orderStatus';

// Colour per (derived) stage so the strip reads at a glance.
const STAGE_COLOR = {
  finding_vendor:      '#C77A0F',
  confirmed:           '#C77A0F',
  finding_rider:       '#1565C0',
  rider_assigned:      '#1565C0',
  on_the_way:          '#1B5E20',
  partially_delivered: '#6b7771',
  awaiting_payment:    '#C77A0F',
};

export default function ActiveOrderStrip() {
  const { activeOrder, deliveryOtp } = useActiveOrder();
  const [dismissed, setDismissed] = useState(false);

  if (!activeOrder || dismissed) return null;

  const derived = deriveStatus(activeOrder);
  const label = orderStatusLabel(activeOrder);
  const color = STAGE_COLOR[derived] ?? '#1B5E20';
  const itemSummary = activeOrder.items?.slice(0, 2).map((i) => i.name).join(', ');

  return (
    <div className="w-full px-4 py-2.5 flex items-center gap-3" style={{ backgroundColor: color, color: '#fff' }}>
      <Package size={16} strokeWidth={2} className="shrink-0 opacity-90" />
      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-3">
        <span className="font-bold text-[13px] leading-snug">{label}</span>
        {itemSummary && (
          <span className="text-[12px] opacity-75 truncate hidden sm:inline">· {itemSummary}</span>
        )}
      </div>
      {deliveryOtp && (
        <span className="shrink-0 text-[12px] font-extrabold bg-white/20 rounded-md px-2 py-0.5">
          OTP {deliveryOtp}
        </span>
      )}
      <Link
        href={`/orders/${activeOrder._id}`}
        className="shrink-0 text-[12px] font-extrabold underline underline-offset-2 opacity-90 hover:opacity-100"
      >
        Track
      </Link>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
        aria-label="Dismiss"
      >
        <X size={15} strokeWidth={2.5} />
      </button>
    </div>
  );
}
