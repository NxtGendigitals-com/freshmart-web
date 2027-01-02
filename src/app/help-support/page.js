'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, HelpCircle, MessageCircle, Send } from 'lucide-react';
import Shell from '@/components/Shell';
import { getMyQueries, submitQuery } from '@/lib/support';
import { friendlyMessage } from '@/lib/friendlyError';
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from '@/lib/contact';

function relTime(iso) {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60)     return 'Just now';
  if (diff < 3600)   return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86_400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function HelpSupportPage() {
  const [queries,    setQueries]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [message,    setMessage]    = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getMyQueries();
        setQueries(Array.isArray(data) ? data : (data?.queries ?? []));
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  async function submit(e) {
    e?.preventDefault();
    const text = message.trim();
    if (text.length < 5) { setError('Please write at least 5 characters'); return; }
    setSubmitting(true); setError('');
    try {
      const res = await submitQuery({ message: text });
      const newQuery = res?.data ?? res;
      if (newQuery?._id) {
        setMessage('');
        setQueries(prev => [newQuery, ...prev]);
      }
    } catch (err) {
      setError(friendlyMessage(err, 'Could not send your message. Please try again.'));
    } finally { setSubmitting(false); }
  }

  return (
    <Shell>
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 130px)' }}>

        {/* ── Scrollable content ── */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-6 space-y-5">

            {/* Intro card */}
            <div className="bg-white border border-line rounded-[18px] p-4 flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-tint text-primary grid place-items-center shrink-0">
                <HelpCircle size={20} strokeWidth={1.8} />
              </div>
              <div>
                <p className="font-extrabold text-[14.5px] text-ink">How can we help?</p>
                <p className="text-[12.5px] text-ink-3 mt-0.5 leading-[1.6]">
                  Write your query below and our team will respond shortly.
                </p>
                <p className="text-[12.5px] text-ink-3 mt-1.5">
                  Or call us at <a href={SUPPORT_PHONE_HREF} className="text-primary font-bold">{SUPPORT_PHONE}</a>
                </p>
              </div>
            </div>

            {/* Error banner */}
            {error && (
              <div className="bg-[#FFEBE6] text-accent text-[13px] font-semibold px-4 py-2.5 rounded-xl">
                {error}
              </div>
            )}

            {/* Query list */}
            {loading ? (
              <p className="text-center text-ink-3 text-[13.5px] py-10">Loading…</p>
            ) : queries.length === 0 ? (
              <div className="flex flex-col items-center gap-2 pt-12 text-center">
                <MessageCircle size={36} className="text-ink-4" strokeWidth={1.5} />
                <p className="font-serif font-semibold text-[18px] text-ink">No queries yet</p>
                <p className="text-[13px] text-ink-3">Submit your first query using the box below.</p>
              </div>
            ) : (
              <div>
                <p className="text-[11px] font-extrabold tracking-widest uppercase text-ink-3 mb-2">
                  Your queries
                </p>
                <div className="bg-white border border-line rounded-[18px] overflow-hidden divide-y divide-line">
                  {queries.map((q) => {
                    const id        = q._id || q.id;
                    const replies   = q.replies ?? [];
                    const lastReply = replies.length > 0 ? replies[replies.length - 1] : null;
                    const hasUnread = lastReply?.from === 'admin';
                    const preview   = lastReply
                      ? (lastReply.from === 'admin' ? 'Support: ' : 'You: ') + lastReply.text
                      : (q.message || q.subject || '');
                    const isOpen = q.status !== 'closed';

                    return (
                      <Link
                        key={id}
                        href={`/help-support/${id}`}
                        className={`flex items-center gap-3 px-4 py-4 hover:bg-line-2 transition-colors ${hasUnread ? 'bg-[#F0FAF2]' : ''}`}
                      >
                        {/* Icon with unread dot */}
                        <div className="relative w-9 h-9 rounded-xl bg-tint grid place-items-center shrink-0">
                          <MessageCircle
                            size={17}
                            className={hasUnread ? 'text-primary' : 'text-ink-4'}
                            strokeWidth={2}
                          />
                          {hasUnread && (
                            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary border-[1.5px] border-white" />
                          )}
                        </div>

                        {/* Body */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-[10.5px] text-ink-4 font-semibold">
                              {relTime(q.updatedAt ?? q.createdAt)}
                            </span>
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${isOpen ? 'bg-[#E3F2FD] text-[#1565C0]' : 'bg-tint text-primary'}`}>
                              {isOpen ? 'Open' : 'Closed'}
                            </span>
                          </div>
                          <p className="text-[13px] text-ink-2 line-clamp-2 leading-[1.4]">{preview}</p>
                          <p className="text-[11px] text-ink-4 mt-0.5">
                            {replies.length === 0
                              ? 'Awaiting reply…'
                              : `${replies.length} message${replies.length !== 1 ? 's' : ''}`}
                          </p>
                        </div>

                        <ChevronRight size={14} className="text-ink-4 shrink-0" strokeWidth={2} />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Compose bar — sticky at bottom ── */}
        <div className="border-t border-line bg-white px-4 sm:px-6 py-3">
          <form
            onSubmit={submit}
            className="max-w-[680px] mx-auto flex items-end gap-3"
          >
            <textarea
              ref={textareaRef}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Describe your issue…"
              rows={1}
              className="flex-1 resize-none min-h-[44px] max-h-[100px] px-4 py-2.5 rounded-[14px] border border-line bg-bg text-[14px] text-ink placeholder:text-ink-4 outline-none focus:border-primary transition-colors leading-[1.5]"
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(e); }
              }}
            />
            <button
              type="submit"
              disabled={submitting || message.trim().length < 5}
              className="w-11 h-11 rounded-[14px] bg-primary text-white grid place-items-center disabled:opacity-50 hover:bg-[#154d18] transition-colors shrink-0"
            >
              <Send size={16} strokeWidth={2.2} />
            </button>
          </form>
        </div>

      </div>
    </Shell>
  );
}
