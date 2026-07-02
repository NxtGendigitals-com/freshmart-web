'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Check, Copy, Gift, Rocket, X } from 'lucide-react';
import { useAppSelector } from '@/redux/hooks';

const APP_ITEMS = ['iOS App Store', 'Google Play', 'Become a vendor', 'Become a rider'];

export default function GetAppLinks() {
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
  const [popup, setPopup] = useState(null); // null | 'soon' | 'referral'
  const [copied, setCopied] = useState(false);

  // Lock scroll while a popup is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = popup ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [popup]);

  const referralCode = user?.referralCode || '';
  const referralLink =
    typeof window !== 'undefined' && referralCode
      ? `${window.location.origin}/login?ref=${encodeURIComponent(referralCode)}`
      : '';

  function handleRefer() {
    // Referral is tied to an account — send guests to log in first.
    if (!user) { router.push('/login'); return; }
    setCopied(false);
    setPopup('referral');
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  const close = () => setPopup(null);

  return (
    <div>
      <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/48">Get the app</h4>
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {APP_ITEMS.map((i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setPopup('soon')}
              className="group flex w-full items-center justify-between gap-3 py-3 text-left text-[13.5px] font-semibold text-white/78 transition hover:text-accent-warm"
            >
              {i}
              <ArrowUpRight size={14} strokeWidth={2.4} className="text-white/36 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-warm" />
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={handleRefer}
            className="group flex w-full items-center justify-between gap-3 py-3 text-left text-[13.5px] font-semibold text-white/78 transition hover:text-accent-warm"
          >
            Refer a friend
            <ArrowUpRight size={14} strokeWidth={2.4} className="text-white/36 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-warm" />
          </button>
        </li>
      </ul>

      {popup && (
        <div
          className="fixed inset-0 z-60 grid place-items-center bg-ink/55 backdrop-blur-sm p-4"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-[420px] bg-white text-ink rounded-[24px] p-8 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute top-4 right-4 w-9 h-9 rounded-xl grid place-items-center text-ink-3 hover:bg-line-2"
            >
              <X size={18} />
            </button>

            {popup === 'soon' ? (
              <>
                <span className="w-16 h-16 rounded-full bg-tint grid place-items-center mx-auto mb-5">
                  <Rocket size={28} className="text-primary" strokeWidth={1.8} />
                </span>
                <h3 className="font-serif font-semibold text-[26px] tracking-tight">Coming soon</h3>
                <p className="text-[14px] text-ink-3 mt-2.5 leading-[1.55]">
                  We&apos;re putting the finishing touches on this. Check back shortly — it&apos;ll be worth the wait.
                </p>
                <button type="button" onClick={close} className="btn-shadow mt-7 h-12 w-full rounded-xl bg-primary text-white! font-extrabold text-[14px]">
                  Got it
                </button>
              </>
            ) : (
              <>
                <span className="w-16 h-16 rounded-full bg-tint grid place-items-center mx-auto mb-5">
                  <Gift size={28} className="text-primary" strokeWidth={1.8} />
                </span>
                <h3 className="font-serif font-semibold text-[26px] tracking-tight">Refer a friend</h3>
                <p className="text-[14px] text-ink-3 mt-2.5 leading-[1.55]">
                  Share your link — when a friend signs up with your code, you both get treated.
                </p>

                <div className="mt-6 text-left">
                  <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-ink-4 mb-1.5">Your referral code</p>
                  <div className="bg-cream border border-line rounded-xl px-4 py-3">
                    <span className="font-mono font-bold text-[20px] tracking-[0.15em] text-ink">{referralCode || '—'}</span>
                  </div>
                </div>

                <div className="mt-4 text-left">
                  <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-ink-4 mb-1.5">Invite link</p>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={referralLink}
                      onFocus={(e) => e.target.select()}
                      className="flex-1 min-w-0 h-12 px-3 rounded-xl bg-line-2 border border-line text-[13px] text-ink-2 outline-none"
                    />
                    <button
                      type="button"
                      onClick={copyLink}
                      className="shrink-0 h-12 px-4 rounded-xl bg-primary text-white! font-bold text-[13px] inline-flex items-center gap-1.5"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
