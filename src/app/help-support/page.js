'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, HelpCircle, MessageCircle, Phone, Plus } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import { getMyQueries } from '@/lib/support';

const FAQS = [
  ['How long does delivery take?',  'Most orders arrive within 10 minutes of placing in our service zones.'],
  ['Can I cancel an order?',         'Yes — within 60 seconds of placing it, free of charge.'],
  ['How do refunds work?',           'Refunds are issued to the original payment method within 3–5 business days.'],
  ['Are products returnable?',       'Yes — open the box, check freshness, raise a return within 1 hour for a no-questions replacement.'],
];

const FALLBACK = [
  { _id: 't1', subject: 'Missing strawberries in OD-2401', status: 'resolved',   updatedAt: new Date(Date.now()-2*86_400_000).toISOString() },
  { _id: 't2', subject: 'Refund pending for OD-2351',      status: 'in_progress',updatedAt: new Date(Date.now()-5*86_400_000).toISOString() },
];
const STATUS_TONE = {
  resolved:    { l: 'Resolved',    tone: 'text-primary bg-tint' },
  in_progress: { l: 'In progress', tone: 'text-[#B8530E] bg-[#FFF1E5]' },
  open:        { l: 'Open',        tone: 'text-[#1565C0] bg-[#E5F0FA]' },
  closed:      { l: 'Closed',      tone: 'text-ink-3 bg-line-2' },
};
function relTime(iso) {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 3600)     return `${Math.max(1, Math.floor(diff/60))}m ago`;
  if (diff < 86_400)   return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86_400)}d ago`;
}

export default function HelpSupportPage() {
  const [tickets, setTickets] = useState([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await getMyQueries();
        const items = Array.isArray(list) ? list : (list?.queries || FALLBACK);
        if (!cancelled) setTickets(items);
      } catch { if (!cancelled) setTickets(FALLBACK); }
    })();
    return () => { cancelled = true; };
  }, []);
  return (
    <Shell>
      <main className="max-w-[1100px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader
          eyebrow="Support"
          title={<>How can we <em className="italic text-primary">help</em>?</>}
          sub="Browse FAQs, chat with a human, or open a ticket — we reply in under an hour."
          right={<Link href="/help-support/new" className="btn-shadow h-[46px] px-5 bg-primary text-white! rounded-[12px] font-extrabold inline-flex items-center gap-2"><Plus size={16} /> New ticket</Link>}
        />

        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          <Tile ic={<MessageCircle size={20} />} t="Live chat" sub="Mon–Sun, 6 AM – 12 AM" />
          <Tile ic={<Phone size={20} />}         t="Call us"   sub="+91 80-4567-1234"     />
          <Tile ic={<HelpCircle size={20} />}    t="Browse FAQs" sub="Quick answers below" />
        </div>

        <section className="mb-10">
          <h2 className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-3">Your tickets</h2>
          <div className="bg-white border border-line rounded-[20px] divide-y divide-line overflow-hidden">
            {tickets.length === 0 ? (
              <div className="p-10 text-center text-ink-3 text-[13.5px]">No tickets yet — open one if you need help.</div>
            ) : tickets.map((t) => {
              const id = t._id || t.id;
              const status = STATUS_TONE[t.status] || STATUS_TONE.open;
              return (
                <Link key={id} href={`/help-support/${id}`} className="flex items-center gap-4 p-5 hover:bg-line-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[14.5px]">{t.subject || t.t}</div>
                    <div className="text-[12.5px] text-ink-3 mt-0.5">Updated {relTime(t.updatedAt) || 'just now'}</div>
                  </div>
                  <span className={`text-[10.5px] font-extrabold tracking-wide uppercase px-2 py-1 rounded-md ${status.tone}`}>{status.l}</span>
                  <ChevronRight size={18} className="text-ink-4" />
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-3">Frequently asked</h2>
          <div className="bg-white border border-line rounded-[24px] p-6 divide-y divide-line">
            {FAQS.map(([q, a]) => (
              <details key={q} className="py-4 first:pt-0 last:pb-0">
                <summary className="font-bold text-[15px] cursor-pointer list-none flex justify-between">
                  {q}<span className="text-ink-3">+</span>
                </summary>
                <p className="text-[13.5px] text-ink-3 mt-2 leading-[1.6]">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </Shell>
  );
}

function Tile({ ic, t, sub }) {
  return (
    <button className="bg-white border border-line rounded-[18px] p-5 text-left hover:border-ink-4 transition-colors">
      <span className="w-11 h-11 rounded-xl bg-tint text-primary grid place-items-center mb-3">{ic}</span>
      <div className="font-bold text-[15px]">{t}</div>
      <div className="text-[12.5px] text-ink-3 mt-1">{sub}</div>
    </button>
  );
}
