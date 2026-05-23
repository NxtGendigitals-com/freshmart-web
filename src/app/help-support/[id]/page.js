'use client';

import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { ArrowLeft, Send, Shield } from 'lucide-react';
import Shell from '@/components/Shell';
import { customerReply, getMyQueries } from '@/lib/support';

const FALLBACK = [
  { _id: 'm1', from: 'customer', name: 'You',    createdAt: new Date().toISOString(),    body: 'Strawberries in OD-2401 looked mouldy on arrival. Can I get a replacement?' },
  { _id: 'm2', from: 'admin',    name: 'Riya · FreshMart Support', createdAt: new Date().toISOString(), body: 'So sorry about that — replacement is on the way.' },
];

function fmt(iso) {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function TicketDetailPage({ params }) {
  const { id } = use(params);
  const [thread, setThread] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch all my queries and find this one (no per-id GET endpoint exists yet).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await getMyQueries();
        const items = Array.isArray(list) ? list : (list?.queries || []);
        const ticket = items.find((q) => (q._id || q.id) === id);
        if (!cancelled) setThread(ticket?.messages?.length ? ticket.messages : FALLBACK);
      } catch { if (!cancelled) setThread(FALLBACK); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [id]);

  async function reply() {
    const body = text.trim();
    if (!body) return;
    const optimistic = { _id: `m${Date.now()}`, from: 'customer', name: 'You', createdAt: new Date().toISOString(), body };
    setThread((t) => [...t, optimistic]);
    setText(''); setBusy(true);
    try { await customerReply(id, body); } catch {} finally { setBusy(false); }
  }

  return (
    <Shell>
      <main className="max-w-[900px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <Link href="/help-support" className="text-[13px] text-ink-3 hover:text-primary inline-flex items-center gap-1.5"><ArrowLeft size={14} /> Support</Link>
        <div className="flex items-end justify-between gap-4 mt-3 mb-6 flex-wrap">
          <div>
            <h1 className="font-serif font-semibold text-[34px] tracking-tight">Ticket {id}</h1>
            <p className="text-ink-3 mt-1">Order issue · opened today</p>
          </div>
          <span className="text-[10.5px] font-extrabold tracking-wide uppercase text-primary bg-tint px-2.5 py-1.5 rounded-md">In progress</span>
        </div>

        <div className="bg-white border border-line rounded-[24px] p-6 sm:p-8 space-y-5">
          {loading ? <p className="text-[13.5px] text-ink-3">Loading ticket…</p> : thread.map((m) => {
            const me = m.from === 'customer';
            return (
              <div key={m._id || m.id} className={`flex gap-3 ${me ? 'flex-row-reverse' : ''}`}>
                <span className={`w-[38px] h-[38px] rounded-full grid place-items-center font-serif font-extrabold text-[14px] shrink-0 ${me ? 'bg-tint text-primary' : 'bg-primary-d text-white'}`}>
                  {me ? 'Y' : <Shield size={16} />}
                </span>
                <div className={`max-w-[80%] ${me ? 'text-right' : ''}`}>
                  <div className="text-[11.5px] text-ink-3 mb-1"><b className="text-ink-2">{m.name || (me ? 'You' : 'FreshMart Support')}</b> · {fmt(m.createdAt)}</div>
                  <div className={`text-[14px] leading-[1.5] inline-block px-4 py-3 rounded-2xl ${me ? 'bg-primary text-white! rounded-tr-md' : 'bg-line-2 text-ink rounded-tl-md'}`}>
                    {m.body}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 bg-white border border-line rounded-[18px] p-3 flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={1}
            placeholder="Reply to FreshMart support…"
            className="flex-1 resize-none outline-none bg-transparent text-[14.5px] py-2 px-2 min-h-[44px] max-h-[160px]"
          />
          <button onClick={reply} disabled={busy || !text.trim()} className="btn-shadow h-11 px-4 rounded-xl bg-primary text-white! font-extrabold inline-flex items-center gap-2 disabled:opacity-60">
            <Send size={15} /> Send
          </button>
        </div>
      </main>
    </Shell>
  );
}
