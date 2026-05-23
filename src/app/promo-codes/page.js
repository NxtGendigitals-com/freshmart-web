'use client';

import { Copy, Ticket } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';

const PROMOS = [
  { code: 'FRESH150', t: '₹150 off your next order',    sub: 'Min order ₹399 · Expires May 31', tone: 'bg-tint border-tint-2 text-primary' },
  { code: 'MANGO35',  t: '35% off Alphonso mangoes',     sub: 'On any 1-dozen box · Expires this Sunday', tone: 'bg-[#FFF1E5] border-[#FCE0C5] text-[#B8530E]' },
  { code: 'BREAKFAST',t: 'Free bread on milk + eggs',    sub: 'Auto-applied at checkout · This week', tone: 'bg-[#FFEBE6] border-[#FCD0C5] text-accent' },
];

export default function PromoCodesPage() {
  return (
    <Shell>
      <main className="max-w-[900px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader eyebrow="Wallet" title={<>Your <em className="italic text-primary">promo codes</em>.</>} sub="Tap to copy, then paste at checkout. We auto-apply some too." />
        <div className="grid sm:grid-cols-2 gap-4">
          {PROMOS.map((p) => (
            <div key={p.code} className={`rounded-[20px] p-6 border ${p.tone}`}>
              <Ticket size={22} />
              <h3 className="font-serif font-semibold text-[22px] leading-tight tracking-tight mt-3">{p.t}</h3>
              <p className="text-[13px] mt-1.5 opacity-75">{p.sub}</p>
              <div className="mt-5 flex items-center gap-2.5 bg-white border border-line rounded-xl p-3">
                <code className="font-mono font-bold text-[15px] flex-1">{p.code}</code>
                <button onClick={() => navigator.clipboard?.writeText(p.code)} className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-primary"><Copy size={13} /> Copy</button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </Shell>
  );
}
