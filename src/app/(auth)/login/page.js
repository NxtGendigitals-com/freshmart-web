'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Clock, Lock, MapPin, Shield, Smartphone, Tag } from 'lucide-react';
import Logo from '@/components/Logo';
import { sendOtp as apiSendOtp, verifyOtp as apiVerifyOtp, registerUser as apiRegister } from '@/lib/auth';
import { useAppDispatch } from '@/redux/hooks';
import { fetchMe, setCredentials } from '@/redux/slices/authSlice';
import { friendlyMessage } from '@/lib/friendlyError';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [pin, setPin] = useState('');
  const [referral, setReferral] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Signup OTP flow
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  // Arriving from a referral link (?ref=CODE) → prefill the code and open signup.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ref = new URLSearchParams(window.location.search).get('ref');
    // One-time sync from the URL (query string is client-only, so this can't
    // run during render without a hydration mismatch).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ref) { setReferral(ref.toUpperCase()); setMode('signup'); }
  }, []);

  function resetSignup() {
    setOtpSent(false);
    setOtp('');
    setError('');
  }

  async function sendOtpLogin() {
    if (!phone) return setError('Enter a mobile number');
    setLoading(true); setError('');
    try {
      await apiSendOtp(phone);
      setOtpSent(true);
    } catch (e) { setError(friendlyMessage(e)); } finally { setLoading(false); }
  }

  async function verifyOtpLogin() {
    if (!otp || otp.length < 6) return setError('Enter the 6-digit OTP');
    setLoading(true); setError('');
    try {
      const res = await apiVerifyOtp(phone, otp);
      dispatch(setCredentials(res));
      dispatch(fetchMe());
      router.push('/');
    } catch (e) { setError(friendlyMessage(e)); } finally { setLoading(false); }
  }

  async function sendOtpSignup() {
    if (!phone) return setError('Enter a mobile number');
    setLoading(true); setError('');
    try {
      await apiSendOtp(phone);
      setOtpSent(true);
    } catch (e) { setError(friendlyMessage(e)); } finally { setLoading(false); }
  }

  async function verifyOtpSignup() {
    if (!otp || otp.length < 6) return setError('Enter the 6-digit OTP');
    setLoading(true); setError('');
    try {
      // Create the account first (ignore "already registered" — user may be re-verifying)
      try {
        await apiRegister({
          name: `${firstName.trim()} ${lastName.trim()}`.trim() || 'User',
          email: email.trim(),
          confirmEmail: email.trim(),
          phone,
          ...(referral.trim() ? { referralCode: referral.trim().toUpperCase() } : {}),
        });
      } catch (regErr) {
        // If account already exists just continue to verify
        if (!regErr.message?.toLowerCase().includes('already')) throw regErr;
      }

      const res = await apiVerifyOtp(phone, otp);
      dispatch(setCredentials(res));
      dispatch(fetchMe());
      router.push('/');
    } catch (e) { setError(friendlyMessage(e)); } finally { setLoading(false); }
  }


  return (
    <>
      {/* TOP STRIP */}
      <div className="bg-primary-d text-white text-[12px] px-4 sm:px-8 py-2.5 flex justify-between items-center">
        <div><span className="pulse-dot" />Riders online · delivering to Indiranagar in <b>9 min</b></div>
        <div className="hidden sm:flex gap-5 opacity-85">
          <a href="#">Help</a>
          <a href="#">Become a vendor</a>
          <a href="#" className="hidden md:inline">Ride with us</a>
        </div>
      </div>

      {/* HEAD */}
      <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-5 flex justify-between items-center">
        <Logo href="/" />
        <div className="flex items-center gap-4 text-[13.5px] text-ink-2">
          <span className="hidden sm:inline text-ink-3">{mode === 'login' ? 'New here?' : 'Already a member?'}</span>
          <button
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); resetSignup(); }}
            className="font-bold text-primary bg-tint border-[1.5px] border-tint-2 px-3.5 py-2 rounded-[10px] hover:bg-tint-2"
          >
            {mode === 'login' ? 'Create account →' : 'Sign in →'}
          </button>
        </div>
      </div>

      {/* STAGE */}
      <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-8 pb-12">
        <div className="grid lg:grid-cols-2 gap-5">
          {/* LEFT BRAND PANEL */}
          <aside className="hidden lg:flex bg-hero-gradient bg-primary-d text-white rounded-[28px] p-11 flex-col gap-8 overflow-hidden relative">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-[11px] font-bold tracking-widest uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-warm" />
                {mode === 'login' ? 'Welcome back' : 'Welcome to Khetan Mart'}
              </div>
              <h1 className="font-serif font-medium text-[54px] leading-[1.02] tracking-tight mt-4.5 mb-4 max-w-[480px]">
                {mode === 'login'
                  ? <>The good stuff is <em className="italic text-accent-warm">10 minutes</em> away.</>
                  : <>Start with <em className="italic text-accent-warm">₹150</em> in your basket.</>}
              </h1>
              <p className="text-[15.5px] leading-[1.55] opacity-80 max-w-[440px]">
                {mode === 'login'
                  ? 'Sign in for your saved baskets, weekly veg box and your address — your fridge is closer than you think.'
                  : "Under a minute to set up. We'll text a one-time code — no password required."}
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-baseline justify-between mb-3.5">
                <span className="text-[11px] font-extrabold tracking-widest uppercase text-accent-warm">Khetan Mart+ benefits</span>
                <span className="font-mono text-[11px] opacity-60">₹0/mo · 30-day trial</span>
              </div>
              <ul className="flex flex-col gap-3">
                {[
                  'Free 10-min delivery on every order above ₹199 — no surge pricing.',
                  'First pick on day-fresh produce before it hits the public catalogue.',
                  '₹150 sign-up credit added to your first basket.',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 text-[13.5px] leading-[1.5]">
                    <span className="w-5.5 h-5.5 rounded-lg bg-white/10 grid place-items-center text-accent-warm shrink-0 mt-0.5 p-1">
                      <Check size={12} strokeWidth={2.8} />
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center pt-1.5">
              <div>
                <div className="font-serif font-semibold text-[32px] tracking-tight leading-none"><span className="text-accent-warm">10</span> min</div>
                <div className="text-[11px] opacity-65 mt-1.5 tracking-wider uppercase font-bold">Avg delivery</div>
              </div>
              <div className="w-px h-8 bg-white/20 mx-6" />
              <div>
                <div className="font-serif font-semibold text-[32px] tracking-tight leading-none">4.9<span className="text-accent-warm">★</span></div>
                <div className="text-[11px] opacity-65 mt-1.5 tracking-wider uppercase font-bold">42k reviews</div>
              </div>
            </div>
          </aside>

          {/* RIGHT FORM PANEL */}
          <section className="bg-white border border-line rounded-[28px] p-7 sm:p-11 flex flex-col">
            {/* TABS */}
            <div className="flex bg-[#F5F6F2] rounded-xl p-1 gap-1 mb-6">
              {['login', 'signup'].map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); resetSignup(); }}
                  className={`flex-1 h-10 rounded-[9px] font-bold text-[13.5px] grid place-items-center transition-all ${
                    mode === m ? 'bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04),0_0_0_1px_var(--color-line)]' : 'text-ink-3'
                  }`}
                >
                  {m === 'login' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>

            <h2 className="font-serif font-medium text-[32px] sm:text-[36px] leading-[1.08] tracking-tight mb-2">
              {mode === 'login'
                ? <>Welcome back, <em className="italic text-primary">fresh-keeper</em>.</>
                : <>Start with <em className="italic text-primary">₹150</em> in your basket.</>}
            </h2>
            <p className="text-[14.5px] text-ink-3 leading-[1.5] max-w-[420px] mb-6">
              {mode === 'login'
                ? 'Sign in to reorder your Sunday veg box or pick up where you left off.'
                : "Under a minute to set up. We'll text a one-time code — no password required."}
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-[13px] px-3 py-2 rounded-lg mb-3">
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <>
                <Field label="Mobile number">
                  <span className="text-[14.5px] font-bold text-ink-2 pr-2.5 border-r border-line h-6 flex items-center gap-1.5">🇮🇳 +91</span>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98xxxxxxxx"
                    className="flex-1 outline-none bg-transparent text-[15px] min-w-0"
                    disabled={otpSent}
                  />
                  {otpSent && (
                    <button
                      onClick={() => { setOtpSent(false); setOtp(''); setError(''); }}
                      className="text-[11.5px] font-extrabold text-ink-3 bg-line px-2 py-1 rounded-md tracking-wide"
                    >
                      CHANGE
                    </button>
                  )}
                </Field>

                {otpSent && (
                  <div>
                    <Field label="Enter OTP">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="6-digit code"
                        className="flex-1 outline-none bg-transparent text-[15px] min-w-0 tracking-[0.3em] font-bold"
                        autoFocus
                      />
                    </Field>
                    <p className="text-[12.5px] text-ink-3 -mt-2 mb-3.5">
                      OTP sent to <span className="font-bold text-ink">+91 {phone}</span> — check your terminal in dev mode.
                    </p>
                  </div>
                )}

                {!otpSent ? (
                  <button
                    onClick={sendOtpLogin}
                    disabled={loading}
                    className="btn-shadow h-[54px] w-full rounded-[13px] bg-primary text-white! font-extrabold text-[15px] tracking-wide flex items-center justify-center gap-2.5 hover:brightness-105 disabled:opacity-60 mt-2 mb-4"
                  >
                    {loading ? 'Sending OTP…' : 'Send OTP'} <ArrowRight size={16} strokeWidth={2.6} />
                  </button>
                ) : (
                  <button
                    onClick={verifyOtpLogin}
                    disabled={loading || otp.length < 6}
                    className="btn-shadow h-[54px] w-full rounded-[13px] bg-primary text-white! font-extrabold text-[15px] tracking-wide flex items-center justify-center gap-2.5 hover:brightness-105 disabled:opacity-60 mt-2 mb-4"
                  >
                    {loading ? 'Verifying…' : 'Verify OTP & sign in'} <ArrowRight size={16} strokeWidth={2.6} />
                  </button>
                )}

                <p className="text-[13px] text-ink-3 text-center leading-[1.55]">
                  Don&apos;t have an account yet? <button onClick={() => { setMode('signup'); resetSignup(); }} className="text-primary font-bold">Create one — it takes 30 seconds.</button>
                </p>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="First name">
                    <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Aanya" className="flex-1 outline-none bg-transparent text-[15px] min-w-0" disabled={otpSent} />
                  </Field>
                  <Field label="Last name">
                    <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Sharma" className="flex-1 outline-none bg-transparent text-[15px] min-w-0" disabled={otpSent} />
                  </Field>
                </div>

                <Field label="Mobile number">
                  <span className="text-[14.5px] font-bold text-ink-2 pr-2.5 border-r border-line h-6 flex items-center gap-1.5">🇮🇳 +91</span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98xxxxxxxx"
                    className="flex-1 outline-none bg-transparent text-[15px] min-w-0"
                    disabled={otpSent}
                  />
                  {otpSent && (
                    <button
                      onClick={() => { setOtpSent(false); setOtp(''); setError(''); }}
                      className="text-[11.5px] font-extrabold text-ink-3 bg-line px-2 py-1 rounded-md tracking-wide"
                    >
                      CHANGE
                    </button>
                  )}
                </Field>

                <Field label="Email address">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 outline-none bg-transparent text-[15px] min-w-0"
                    disabled={otpSent}
                  />
                </Field>

                <Field label="Referral code (optional)">
                  <input
                    type="text"
                    value={referral}
                    onChange={(e) => setReferral(e.target.value.toUpperCase())}
                    placeholder="Friend's code"
                    className="flex-1 outline-none bg-transparent text-[15px] min-w-0 uppercase tracking-wide"
                    disabled={otpSent}
                  />
                </Field>

                {otpSent && (
                  <div>
                    <Field label="Enter OTP">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="6-digit code"
                        className="flex-1 outline-none bg-transparent text-[15px] min-w-0 tracking-[0.3em] font-bold"
                        autoFocus
                      />
                    </Field>
                    <p className="text-[12.5px] text-ink-3 -mt-2 mb-3.5">
                      OTP sent to <span className="font-bold text-ink">+91 {phone}</span> — check your browser console in dev mode.
                    </p>
                  </div>
                )}

                {!otpSent ? (
                  <button
                    onClick={sendOtpSignup}
                    disabled={loading}
                    className="btn-shadow h-[54px] w-full rounded-[13px] bg-primary text-white! font-extrabold text-[15px] tracking-wide flex items-center justify-center gap-2.5 hover:brightness-105 disabled:opacity-60 mt-2 mb-4"
                  >
                    {loading ? 'Sending OTP…' : 'Send OTP'} <ArrowRight size={16} strokeWidth={2.6} />
                  </button>
                ) : (
                  <button
                    onClick={verifyOtpSignup}
                    disabled={loading || otp.length < 4}
                    className="btn-shadow h-[54px] w-full rounded-[13px] bg-primary text-white! font-extrabold text-[15px] tracking-wide flex items-center justify-center gap-2.5 hover:brightness-105 disabled:opacity-60 mt-2 mb-4"
                  >
                    {loading ? 'Verifying…' : 'Verify OTP & create account'} <ArrowRight size={16} strokeWidth={2.6} />
                  </button>
                )}

                <p className="text-[13px] text-ink-3 text-center leading-[1.55]">
                  Already shopping with us? <button onClick={() => { setMode('login'); resetSignup(); }} className="text-primary font-bold">Sign in instead →</button>
                </p>
              </>
            )}

            <div className="mt-auto pt-6 text-[11.5px] text-ink-4 leading-[1.55]">
              By continuing you agree to Khetan Mart&apos;s <a href="#" className="underline underline-offset-[3px] text-ink-3">Terms of Service</a> and <a href="#" className="underline underline-offset-[3px] text-ink-3">Privacy Policy</a>. We&apos;ll occasionally text you about your orders — never spam.
            </div>
          </section>
        </div>

        {/* trust row */}
        <div className="max-w-[1320px] mx-auto pt-10 flex flex-wrap gap-2.5 justify-center">
          {[
            { ic: <Lock size={12} strokeWidth={2.4} />,        t: 'Bank-grade encryption' },
            { ic: <Shield size={12} strokeWidth={2.4} />,      t: 'One-tap OTP login' },
            { ic: <Clock size={12} strokeWidth={2.4} />,       t: 'Cancel up to 60 sec' },
            { ic: <Smartphone size={12} strokeWidth={2.4} />,  t: 'Human support, 6 AM – 12 AM' },
          ].map((p) => (
            <div key={p.t} className="inline-flex items-center gap-2.5 bg-white border border-line rounded-full px-4 py-2 text-[12.5px] font-semibold text-ink-2">
              <span className="w-5.5 h-5.5 rounded-full bg-tint text-primary grid place-items-center shrink-0">{p.ic}</span>
              {p.t}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Field({ label, icon, children }) {
  return (
    <div className="flex flex-col gap-1.5 mb-3.5">
      <label className="text-[11.5px] font-extrabold tracking-wider uppercase text-ink-2">{label}</label>
      <div className="flex items-center gap-2.5 h-[52px] border-[1.5px] border-line bg-white rounded-xl px-3.5 focus-within:border-primary focus-within:shadow-[0_0_0_4px_var(--color-tint)] transition-all">
        {icon && <span className="text-ink-3 shrink-0">{icon}</span>}
        {children}
      </div>
    </div>
  );
}
