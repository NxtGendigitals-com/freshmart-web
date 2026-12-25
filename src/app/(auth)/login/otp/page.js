'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Shield } from 'lucide-react';
import Logo from '@/components/Logo';
import { sendOtp as apiSendOtp, verifyOtp as apiVerifyOtp } from '@/lib/auth';
import { useAppDispatch } from '@/redux/hooks';
import { fetchMe, setCredentials } from '@/redux/slices/authSlice';
import { friendlyMessage } from '@/lib/friendlyError';

const LEN = 6;

export default function OtpPage() {
  return (
    <Suspense fallback={null}>
      <OtpInner />
    </Suspense>
  );
}

function OtpInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const phone = sp.get('phone') || '';
  const dispatch = useAppDispatch();
  const [digits, setDigits] = useState(Array(LEN).fill(''));
  const [seconds, setSeconds] = useState(45);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputs = useRef([]);

  useEffect(() => { inputs.current[0]?.focus(); }, []);
  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  function onChange(i, v) {
    if (!/^\d?$/.test(v)) return;
    const next = [...digits]; next[i] = v; setDigits(next);
    if (v && i < LEN - 1) inputs.current[i + 1]?.focus();
  }
  function onKeyDown(i, e) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
  }

  async function verify() {
    const otp = digits.join('');
    if (otp.length !== LEN) return setError('Enter the 6-digit code');
    setLoading(true); setError('');
    try {
      const res = await apiVerifyOtp(phone, otp);
      dispatch(setCredentials(res));
      dispatch(fetchMe());
      router.push('/');
    } catch (e) { setError(friendlyMessage(e)); } finally { setLoading(false); }
  }

  async function resend() {
    if (seconds > 0) return;
    try { await apiSendOtp(phone); setSeconds(45); } catch (e) { setError(friendlyMessage(e)); }
  }

  return (
    <>
      <div className="bg-primary-d text-white text-[12px] px-4 sm:px-8 py-2.5 flex items-center">
        <span className="pulse-dot" /> Securing your account
      </div>
      <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-5 flex justify-between items-center">
        <Logo />
        <button onClick={() => router.back()} className="text-[13px] text-ink-2 font-semibold inline-flex items-center gap-1.5 hover:text-primary">
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <div className="flex-1 grid place-items-center px-4 pb-16">
        <section className="bg-white border border-line rounded-[28px] p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-tint text-primary grid place-items-center mx-auto mb-5">
            <Shield size={26} strokeWidth={2} />
          </div>
          <h1 className="font-serif font-medium text-[30px] tracking-tight leading-tight mb-2">Verify your number</h1>
          <p className="text-[14px] text-ink-3 mb-7">We've sent a 6-digit code to <b className="text-ink">+91 {phone || '••••••••••'}</b></p>

          <div className="flex justify-center gap-2 mb-6">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => (inputs.current[i] = el)}
                value={d}
                onChange={(e) => onChange(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(i, e)}
                inputMode="numeric"
                maxLength={1}
                className="w-12 h-14 sm:w-14 sm:h-16 text-center text-[24px] font-extrabold font-serif border-[1.5px] border-line rounded-xl focus:border-primary focus:outline-none focus:shadow-[0_0_0_4px_var(--color-tint)]"
              />
            ))}
          </div>

          {error && <p className="text-red-600 text-[13px] mb-3">{error}</p>}

          <button
            onClick={verify}
            disabled={loading}
            className="btn-shadow h-[54px] w-full rounded-[13px] bg-primary text-white! font-extrabold text-[15px] tracking-wide inline-flex items-center justify-center gap-2.5 hover:brightness-105 disabled:opacity-60"
          >
            {loading ? 'Verifying…' : 'Verify & continue'} <ArrowRight size={16} strokeWidth={2.6} />
          </button>

          <p className="text-[13px] text-ink-3 mt-5">
            Didn't get the code?{' '}
            <button onClick={resend} disabled={seconds > 0} className={`font-bold ${seconds > 0 ? 'text-ink-4' : 'text-primary'}`}>
              {seconds > 0 ? `Resend in ${seconds}s` : 'Resend code'}
            </button>
          </p>
        </section>
      </div>
    </>
  );
}
