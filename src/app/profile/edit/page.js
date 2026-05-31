'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Camera, Check, Mail, Phone, User } from 'lucide-react';
import Shell from '@/components/Shell';
import { api } from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setUser } from '@/redux/slices/authSlice';

export default function ProfileEditPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user) || {};
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [avatar, setAvatar] = useState(user.avatar || null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function onSave() {
    setSaving(true); setErr(''); setMsg('');
    try {
      const res = await api.patch('/api/users/me', { name, email, avatar });
      dispatch(setUser({ ...user, name, email, avatar, ...(res?.user || {}) }));
      setMsg('Saved');
      setTimeout(() => router.push('/profile'), 700);
    } catch (e) { setErr(e.message); } finally { setSaving(false); }
  }

  function onPick(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(f);
  }

  return (
    <Shell>
      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <Link href="/profile" className="text-[13px] text-ink-3 hover:text-primary inline-flex items-center gap-1.5"><ArrowLeft size={14} /> Back to profile</Link>
        <h1 className="font-serif font-semibold text-[36px] tracking-tight mt-3 mb-1.5">Edit profile</h1>
        <p className="text-ink-3 mb-8">Update your name, email and avatar.</p>

        <div className="bg-white border border-line rounded-[24px] p-6 sm:p-8">
          {/* AVATAR */}
          <div className="flex items-center gap-5 mb-7">
            <div className="relative">
              <span className="w-20 h-20 rounded-2xl bg-tint text-primary grid place-items-center font-serif font-extrabold text-[28px] overflow-hidden">
                {avatar ? <img src={avatar} alt="" loading="lazy" className="w-full h-full object-cover" /> : (name || '?')[0]}
              </span>
              <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-white! grid place-items-center cursor-pointer border-2 border-white">
                <Camera size={14} />
                <input type="file" accept="image/*" onChange={onPick} className="hidden" />
              </label>
            </div>
            <div>
              <div className="font-bold text-[16px]">{name || 'Your name'}</div>
              <div className="text-[12.5px] text-ink-3 mt-0.5">PNG / JPG, square works best</div>
            </div>
          </div>

          <Field label="Full name" icon={<User size={18} />}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Aanya Sharma" className="flex-1 outline-none bg-transparent text-[15px]" />
          </Field>
          <Field label="Email" icon={<Mail size={18} />}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="flex-1 outline-none bg-transparent text-[15px]" />
          </Field>
          <Field label="Phone" icon={<Phone size={18} />}>
            <span className="text-[14.5px] font-bold text-ink-2 pr-2.5 border-r border-line h-6 flex items-center">🇮🇳 +91</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98xxxxxxxx" className="flex-1 outline-none bg-transparent text-[15px] min-w-0" disabled />
            <span className="text-[10.5px] font-extrabold tracking-wide text-ink-4 uppercase">Locked</span>
          </Field>

          {err && <p className="text-red-600 text-[13px] mb-3">{err}</p>}
          {msg && <p className="text-primary text-[13px] mb-3 inline-flex items-center gap-1.5"><Check size={14} /> {msg}</p>}

          <div className="flex gap-3 mt-3">
            <button onClick={onSave} disabled={saving} className="btn-shadow h-[52px] px-7 rounded-[13px] bg-primary text-white! font-extrabold flex-1 disabled:opacity-60">
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            <Link href="/profile" className="h-[52px] px-7 rounded-[13px] border-[1.5px] border-line bg-white font-bold inline-flex items-center justify-center">Cancel</Link>
          </div>
        </div>
      </main>
    </Shell>
  );
}

function Field({ label, icon, children }) {
  return (
    <div className="flex flex-col gap-1.5 mb-4">
      <label className="text-[11.5px] font-extrabold tracking-wider uppercase text-ink-2">{label}</label>
      <div className="flex items-center gap-2.5 h-[52px] border-[1.5px] border-line bg-white rounded-xl px-3.5 focus-within:border-primary focus-within:shadow-[0_0_0_4px_var(--color-tint)] transition-all">
        {icon && <span className="text-ink-3 shrink-0">{icon}</span>}
        {children}
      </div>
    </div>
  );
}
