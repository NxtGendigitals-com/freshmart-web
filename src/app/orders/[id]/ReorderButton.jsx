'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Check } from 'lucide-react';
import { useAppDispatch } from '@/redux/hooks';
import { addItem } from '@/redux/slices/cartSlice';

/**
 * Adds every line item from a past order back into the cart, then sends the
 * user to the cart. Items that are no longer available (vendor offline / out of
 * range) get pruned automatically by the AvailabilityProvider's cart cleanup.
 */
export default function ReorderButton({ items = [] }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [done, setDone] = useState(false);

  function reorder() {
    if (!items.length) return;
    items.forEach((it) => {
      if (!it.productId) return;
      dispatch(addItem({
        productId: it.productId,
        name: it.name,
        price: it.price,
        coverImage: it.coverImage ?? null,
        category: it.category,
        qty: it.qty,
      }));
    });
    setDone(true);
    setTimeout(() => router.push('/cart'), 500);
  }

  return (
    <button
      onClick={reorder}
      disabled={done || items.length === 0}
      className="w-full h-11 rounded-xl bg-primary text-white! font-extrabold text-[13px] inline-flex items-center justify-center gap-2 disabled:opacity-70"
    >
      {done ? <><Check size={14} /> Added to cart</> : <><RefreshCw size={14} /> Reorder these items</>}
    </button>
  );
}
