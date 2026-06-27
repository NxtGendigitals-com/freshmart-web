'use client';

import Link from 'next/link';
import { Ticket, ArrowRight } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';

// There is no "list promo codes" backend endpoint — codes are validated at
// checkout via POST /api/orders/validate-coupon. So we don't invent codes here;
// we point the user to where a code is actually applied.
export default function PromoCodesPage() {
  return (
    <Shell>
      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader eyebrow="Wallet" title={<>Promo <em className="italic text-primary">codes</em>.</>} sub="Have a code? Apply it at checkout — we'll validate it against your cart." />

        <div className="bg-white border border-line rounded-[24px] p-10 text-center">
          <span className="w-16 h-16 rounded-full bg-tint text-primary grid place-items-center mx-auto mb-5">
            <Ticket size={28} strokeWidth={1.8} />
          </span>
          <h2 className="font-serif font-semibold text-[24px] tracking-tight">Apply a code at checkout</h2>
          <p className="text-[14px] text-ink-3 mt-2 leading-[1.55] max-w-[440px] mx-auto">
            Enter your promo code in the “Have a promo code?” box on the checkout page. Valid codes are applied to your order total automatically.
          </p>
          <Link href="/cart" className="btn-shadow inline-flex items-center gap-2 mt-6 h-[50px] px-6 rounded-[13px] bg-primary text-white! font-extrabold">
            Go to cart <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
        </div>
      </main>
    </Shell>
  );
}
