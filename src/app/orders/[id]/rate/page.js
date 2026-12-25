'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useState } from 'react';
import { ArrowLeft, Check, Star, Truck } from 'lucide-react';
import Shell from '@/components/Shell';
import { api } from '@/lib/api';
import { friendlyMessage } from '@/lib/friendlyError';

const QUICK_TAGS = [
  'Came on time', 'Picked fresh', 'Well packed', 'Polite rider', 'Cold-chain intact', 'Will reorder',
];

export default function RateOrderPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [overall, setOverall] = useState(0);
  const [tags, setTags] = useState([]);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  function toggleTag(t) { setTags((curr) => curr.includes(t) ? curr.filter((x) => x !== t) : [...curr, t]); }

  async function submit() {
    if (overall === 0) { setErr('Pick an overall rating first'); return; }
    setBusy(true); setErr('');
    try {
      // Backend schema: { product?: 1-5, rider?: 1-5, comment? }. Map the overall
      // score to `product` and fold the chosen tags into the comment so they're
      // not lost (backend has no tags/per-item fields).
      const fullComment = [
        tags.length ? `Highlights: ${tags.join(', ')}` : '',
        comment.trim(),
      ].filter(Boolean).join('\n').slice(0, 500);
      await api.post(`/api/orders/${id}/rate`, {
        product: overall,
        ...(fullComment ? { comment: fullComment } : {}),
      });
      setDone(true);
      setTimeout(() => router.push(`/orders/${id}`), 1200);
    } catch (e) { setErr(friendlyMessage(e)); } finally { setBusy(false); }
  }

  if (done) {
    return (
      <Shell>
        <main className="max-w-[640px] mx-auto px-4 py-20 text-center">
          <span className="w-20 h-20 rounded-full bg-tint text-primary grid place-items-center mx-auto mb-5"><Check size={36} /></span>
          <h1 className="font-serif font-semibold text-[32px]">Thanks for rating!</h1>
          <p className="text-ink-3 mt-2">Your feedback helps neighbours pick the best produce.</p>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <Link href={`/orders/${id}`} className="text-[13px] text-ink-3 hover:text-primary inline-flex items-center gap-1.5"><ArrowLeft size={14} /> Order {id}</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-3">Rate your order</h1>
        <p className="text-ink-3 mt-1.5 mb-7">A few seconds, two questions, big impact.</p>

        {/* Overall */}
        <div className="bg-white border border-line rounded-[24px] p-7 text-center">
          <div className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-3">Overall experience</div>
          <Stars value={overall} onChange={setOverall} size={36} />
          <div className="text-[13px] text-ink-3 mt-3">{['Tap to rate','Awful','Not great','Okay','Good','Loved it'][overall]}</div>
        </div>

        {/* Quick tags */}
        <div className="bg-white border border-line rounded-[24px] p-6 mt-5">
          <div className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-3">What stood out?</div>
          <div className="flex flex-wrap gap-2">
            {QUICK_TAGS.map((t) => (
              <button key={t} onClick={() => toggleTag(t)} className={`h-9 px-3.5 rounded-full text-[12.5px] font-bold border ${tags.includes(t) ? 'bg-primary text-white! border-primary' : 'bg-white text-ink-2 border-line hover:bg-line-2'}`}>{t}</button>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div className="bg-white border border-line rounded-[24px] p-6 mt-5">
          <div className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-2.5">Anything else? (optional)</div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            placeholder="Tell us what went well or what we can fix."
            className="w-full border-[1.5px] border-line rounded-xl p-3.5 text-[14.5px] outline-none focus:border-primary focus:shadow-[0_0_0_4px_var(--color-tint)] transition-all resize-y"
          />
        </div>

        {err && <p className="text-red-600 text-[13px] mt-3">{err}</p>}

        <div className="mt-6 flex gap-3 items-center">
          <Truck size={16} className="text-ink-3" />
          <span className="text-[12.5px] text-ink-3">Reviews are anonymous to the rider.</span>
          <button onClick={submit} disabled={busy} className="btn-shadow ml-auto h-[52px] px-7 rounded-[13px] bg-primary text-white! font-extrabold disabled:opacity-60">
            {busy ? 'Submitting…' : 'Submit review'}
          </button>
        </div>
      </main>
    </Shell>
  );
}

function Stars({ value, onChange, size = 24 }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} onClick={() => onChange(n)} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} aria-label={`${n} star`} className="grid place-items-center">
          <Star size={size} className={n <= (hover || value) ? 'fill-accent-warm text-accent-warm' : 'text-line'} strokeWidth={1.5} />
        </button>
      ))}
    </div>
  );
}
