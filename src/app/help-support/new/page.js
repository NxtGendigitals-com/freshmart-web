'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import Shell from '@/components/Shell';
import { submitQuery } from '@/lib/support';
import { friendlyMessage } from '@/lib/friendlyError';

const TOPICS = [
  { id: 'order',     l: 'Order issue',     d: 'Missing, wrong or damaged item' },
  { id: 'delivery',  l: 'Delivery delay',  d: 'Rider stuck, late, unreachable' },
  { id: 'refund',    l: 'Refund / payment',d: 'Wrong charge, refund pending' },
  { id: 'account',   l: 'Account & login', d: 'OTP, password, profile' },
  { id: 'other',     l: 'Something else',  d: 'General feedback or query' },
];

export default function NewTicketPage() {
  const router = useRouter();
  const [topic, setTopic] = useState('order');
  const [orderId, setOrderId] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit() {
    if (!subject || !body) { setErr('Subject and details are required'); return; }
    setBusy(true); setErr('');
    try {
      // Backend only stores a single `message` (min 5 chars); fold the topic,
      // order ref and subject into it so no context is lost.
      const topicLabel = TOPICS.find((t) => t.id === topic)?.l || topic;
      const message = [
        `[${topicLabel}]${orderId ? ` Order ${orderId}` : ''}`,
        subject,
        '',
        body,
      ].join('\n').trim();
      const res = await submitQuery({ message });
      const newId = res?._id || res?.query?._id;
      router.push(newId ? `/help-support/${newId}` : '/help-support');
    } catch (e) { setErr(friendlyMessage(e)); } finally { setBusy(false); }
  }

  return (
    <Shell>
      <main className="max-w-[860px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <Link href="/help-support" className="text-[13px] text-ink-3 hover:text-primary inline-flex items-center gap-1.5"><ArrowLeft size={14} /> Back to support</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-3 mb-1.5">Open a support ticket</h1>
        <p className="text-ink-3 mb-8">Tell us what's happening — we reply within an hour during support hours.</p>

        <div className="bg-white border border-line rounded-[24px] p-6 sm:p-8 space-y-5">
          <div>
            <div className="text-[11.5px] font-extrabold tracking-wider uppercase text-ink-2 mb-2.5">What's this about?</div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {TOPICS.map((t) => (
                <button key={t.id} onClick={() => setTopic(t.id)} className={`text-left p-3.5 rounded-xl border-[1.5px] ${topic === t.id ? 'border-primary bg-tint' : 'border-line bg-white hover:border-ink-4'}`}>
                  <div className="font-bold text-[14px]">{t.l}</div>
                  <div className="text-[12.5px] text-ink-3 mt-0.5">{t.d}</div>
                </button>
              ))}
            </div>
          </div>

          <Field label="Related order (optional)">
            <input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="OD-2418" className="flex-1 outline-none bg-transparent text-[15px]" />
          </Field>
          <Field label="Subject">
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief summary" className="flex-1 outline-none bg-transparent text-[15px]" />
          </Field>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-extrabold tracking-wider uppercase text-ink-2">Tell us the details</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={6}
              placeholder="What happened, when, and what you'd like us to do."
              className="border-[1.5px] border-line rounded-xl p-3.5 text-[14.5px] bg-white outline-none focus:border-primary focus:shadow-[0_0_0_4px_var(--color-tint)] transition-all resize-y"
            />
          </div>

          {err && <p className="text-red-600 text-[13px]">{err}</p>}

          <div className="flex gap-3">
            <button onClick={submit} disabled={busy} className="btn-shadow h-[52px] px-7 rounded-[13px] bg-primary text-white! font-extrabold flex-1 inline-flex items-center justify-center gap-2 disabled:opacity-60">
              <MessageCircle size={16} /> {busy ? 'Submitting…' : 'Submit ticket'}
            </button>
            <Link href="/help-support" className="h-[52px] px-6 rounded-[13px] border-[1.5px] border-line bg-white font-bold inline-flex items-center justify-center">Cancel</Link>
          </div>
        </div>
      </main>
    </Shell>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11.5px] font-extrabold tracking-wider uppercase text-ink-2">{label}</label>
      <div className="flex items-center gap-2.5 h-[48px] border-[1.5px] border-line bg-white rounded-xl px-3.5 focus-within:border-primary focus-within:shadow-[0_0_0_4px_var(--color-tint)] transition-all">
        {children}
      </div>
    </div>
  );
}
