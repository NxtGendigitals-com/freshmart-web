'use client';

import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { ArrowLeft, Send, Shield } from 'lucide-react';
import Shell from '@/components/Shell';
import { customerReply, getMyQueries } from '@/lib/support';

// Flatten a SupportQuery into a chat thread: the original `message` is the
// customer's first message, then each reply ({ from, text, createdAt }).
function threadFromQuery(q) {
  if (!q) return [];
  const first = { _id: `${q._id}-root`, from: 'customer', text: q.message, createdAt: q.createdAt };
  const replies = (q.replies || []).map((r, i) => ({
    _id: r._id || `${q._id}-r${i}`,
    from: r.from,
    text: r.text,
    createdAt: r.createdAt,
  }));
  return [first, ...replies];
}

function fmt(iso) {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function TicketDetailPage({ params }) {
  const { id } = use(params);
  const [thread, setThread] = useState([]);
  const [found, setFound] = useState(true);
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
        if (cancelled) return;
        setFound(!!ticket);
        setThread(threadFromQuery(ticket));
      } catch { if (!cancelled) { setFound(false); setThread([]); } }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [id]);

  async function reply() {
    const body = text.trim();
    if (!body) return;
    const optimistic = { _id: `m${Date.now()}`, from: 'customer', text: body, createdAt: new Date().toISOString() };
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
          {loading ? (
            <p className="text-[13.5px] text-ink-3">Loading ticket…</p>
          ) : !found ? (
            <div className="text-center py-6">
              <p className="font-serif font-semibold text-[20px]">Ticket not found</p>
              <p className="text-[13.5px] text-ink-3 mt-1.5">This ticket doesn&apos;t exist on your account. <Link href="/help-support" className="text-primary font-bold">Back to support →</Link></p>
            </div>
          ) : thread.map((m) => {
            const me = m.from === 'customer';
            return (
              <div key={m._id} className={`flex gap-3 ${me ? 'flex-row-reverse' : ''}`}>
                <span className={`w-[38px] h-[38px] rounded-full grid place-items-center font-serif font-extrabold text-[14px] shrink-0 ${me ? 'bg-tint text-primary' : 'bg-primary-d text-white'}`}>
                  {me ? 'Y' : <Shield size={16} />}
                </span>
                <div className={`max-w-[80%] ${me ? 'text-right' : ''}`}>
                  <div className="text-[11.5px] text-ink-3 mb-1"><b className="text-ink-2">{me ? 'You' : 'Khetan Mart Support'}</b> · {fmt(m.createdAt)}</div>
                  <div className={`text-[14px] leading-[1.5] inline-block px-4 py-3 rounded-2xl ${me ? 'bg-primary text-white! rounded-tr-md' : 'bg-line-2 text-ink rounded-tl-md'}`}>
                    {m.text}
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
            placeholder="Reply to Khetan Mart support…"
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
