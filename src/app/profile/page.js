'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell, ChevronRight, Gift, Heart, HelpCircle,
  LogOut, MapPin, Package, Shield, Pencil, Copy, Check, Globe,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchMe, logoutThunk } from '@/redux/slices/authSlice';
import { selectLang, setLang } from '@/redux/slices/languageSlice';
import { updateMe } from '@/lib/users';
import { api } from '@/lib/api';

const SECTIONS = [
  {
    title: 'Account',
    items: [
      { ic: MapPin,     label: 'Saved addresses', sub: 'Delivery locations',      iconBg: '#E3F2FD', iconColor: '#1565C0', href: '/saved-addresses' },
      { ic: Bell,       label: 'Notifications',   sub: 'Order alerts & updates',  iconBg: '#FFF8EC', iconColor: '#F2A93B', href: '/notifications'   },
    ],
  },
  {
    title: 'Orders & Help',
    items: [
      { ic: Package,    label: 'My orders',       sub: 'Past & active orders',    iconBg: '#E8F5E9', iconColor: '#1B5E20', href: '/orders'       },
      { ic: Heart,      label: 'Wishlist',         sub: 'Your saved items',        iconBg: '#FFEBE6', iconColor: '#D7372B', href: '/wishlist'     },
      { ic: Gift,       label: 'Promo codes',      sub: 'Redeem discounts',        iconBg: '#F3E8FF', iconColor: '#7C3AED', href: '/promo-codes'  },
      { ic: HelpCircle, label: 'Help & support',   sub: 'Send us a message',       iconBg: '#E3F2FD', iconColor: '#1565C0', href: '/help-support' },
    ],
  },
  {
    title: 'Legal',
    items: [
      { ic: Shield, label: 'Privacy policy', sub: 'Policies & terms', iconBg: '#E8F5E9', iconColor: '#1B5E20', href: '/legal' },
    ],
  },
];

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const router   = useRouter();

  const fetchedUser = useAppSelector((s) => s.auth.user);
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const lang        = useAppSelector(selectLang);

  function chooseLang(next) {
    if (next === lang) return;
    dispatch(setLang(next));
    // Best-effort persist to the customer profile (ignored if logged out).
    if (accessToken) updateMe({ language: next }).catch(() => {});
  }

  const [orderCount,   setOrderCount]   = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [copied,       setCopied]       = useState(false);

  useEffect(() => {
    if (accessToken) dispatch(fetchMe());
  }, [accessToken, dispatch]);

  useEffect(() => {
    if (!accessToken) return;
    api.get('/api/orders?limit=1')
      .then((d) => setOrderCount(d?.total ?? d?.data?.total ?? 0))
      .catch(() => setOrderCount(0))
      .finally(() => setStatsLoading(false));
  }, [accessToken]);

  const user          = fetchedUser || {};
  const addressCount  = user.addresses?.length ?? 0;
  const wishlistCount = user.wishlist?.length  ?? 0;
  const initial       = (user.name?.trim()?.[0] ?? '?').toUpperCase();
  const memberYear    = user.createdAt ? new Date(user.createdAt).getFullYear() : null;

  const statsData = [
    { label: 'Orders',    val: orderCount,    loading: statsLoading },
    { label: 'Addresses', val: addressCount,  loading: false },
    { label: 'Wishlist',  val: wishlistCount, loading: false },
  ];

  async function handleLogout() {
    await dispatch(logoutThunk());
    router.push('/');
  }

  async function copyCode() {
    if (!user.referralCode) return;
    try {
      await navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  }

  return (
    <Shell>
      <div className="bg-bg min-h-screen">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12">

          {/* ── Page title ── */}
          <h1 className="font-serif font-bold text-[32px] sm:text-[38px] tracking-tight text-ink mb-8">
            Profile
          </h1>

          <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">

            {/* ══════════════════════════════════════
                LEFT — identity + stats (sticky)
            ══════════════════════════════════════ */}
            <div className="w-full lg:w-[300px] xl:w-[340px] shrink-0 lg:sticky lg:top-8 flex flex-col gap-4">

              {/* Avatar card */}
              <div className="bg-white rounded-[22px] p-6" style={{ border: '1px solid var(--color-line)' }}>
                <div className="flex items-start justify-between mb-5">
                  <div
                    className="w-16 h-16 rounded-[18px] grid place-items-center font-serif font-bold text-[26px]"
                    style={{ background: '#F2A93B', color: '#0F3D13' }}
                  >
                    {initial}
                  </div>
                  <Link
                    href="/profile/edit"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-bold text-primary transition-colors hover:bg-tint-2"
                    style={{ backgroundColor: 'var(--color-tint)', border: '1px solid var(--color-tint-2)' }}
                  >
                    <Pencil size={12} strokeWidth={2.5} />
                    Edit
                  </Link>
                </div>

                <div>
                  {memberYear && (
                    <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-ink-4 mb-1">
                      Member since {memberYear}
                    </p>
                  )}
                  <p className="font-extrabold text-[20px] text-ink leading-snug truncate">
                    {user.name || '—'}
                  </p>
                  {user.email && (
                    <p className="text-[13px] text-ink-3 mt-1 truncate">{user.email}</p>
                  )}
                  {user.phone && (
                    <p className="text-[13px] text-ink-3 mt-0.5">{user.phone}</p>
                  )}
                </div>
              </div>

              {/* Stats card */}
              <div className="bg-white rounded-[22px] overflow-hidden" style={{ border: '1px solid var(--color-line)' }}>
                {statsData.map((s, i) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between px-6 py-4"
                    style={{ borderBottom: i < statsData.length - 1 ? '1px solid var(--color-line)' : 'none' }}
                  >
                    <span className="text-[13.5px] font-semibold text-ink-2">{s.label}</span>
                    {s.loading ? (
                      <div className="w-8 h-5 bg-line rounded animate-pulse" />
                    ) : (
                      <span className="font-serif font-bold text-[18px] text-ink">{s.val ?? '—'}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Referral code */}
              {user.referralCode && (
                <div className="bg-white rounded-[22px] p-6" style={{ border: '1px solid var(--color-line)' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <Gift size={15} className="text-primary" />
                    <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-ink-4">Your referral code</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[20px] tracking-[0.15em] text-ink flex-1 truncate">{user.referralCode}</span>
                    <button
                      onClick={copyCode}
                      className="shrink-0 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-primary px-3 py-2 rounded-lg transition-colors hover:bg-tint-2"
                      style={{ backgroundColor: 'var(--color-tint)', border: '1px solid var(--color-tint-2)' }}
                    >
                      {copied ? <><Check size={13} strokeWidth={2.5} /> Copied</> : <><Copy size={13} strokeWidth={2.5} /> Copy</>}
                    </button>
                  </div>
                  <p className="text-[12px] text-ink-3 mt-2.5 leading-[1.5]">Share with friends — they enter it when they sign up.</p>
                </div>
              )}

              {/* Sign out */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-[16px] bg-white text-[14px] font-bold transition-colors hover:bg-red-50"
                style={{ border: '1px solid #FCD0C5', color: '#D7372B' }}
              >
                <LogOut size={15} strokeWidth={2} />
                Sign out
              </button>

              <p className="text-center text-[11.5px] text-ink-4">Khetan Mart v1.0.0</p>
            </div>

            {/* ══════════════════════════════════════
                RIGHT — menu sections
            ══════════════════════════════════════ */}
            <div className="flex-1 min-w-0 flex flex-col gap-5">
              {SECTIONS.map((section) => (
                <div key={section.title}>
                  <p className="text-[10.5px] font-extrabold tracking-[0.16em] uppercase text-ink-3 mb-2.5 px-1">
                    {section.title}
                  </p>
                  <div className="bg-white rounded-[22px] overflow-hidden" style={{ border: '1px solid var(--color-line)' }}>
                    {section.items.map((item, i) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-tint"
                        style={{ borderBottom: i < section.items.length - 1 ? '1px solid var(--color-line)' : 'none' }}
                      >
                        <span
                          className="w-10 h-10 rounded-[11px] grid place-items-center shrink-0"
                          style={{ backgroundColor: item.iconBg }}
                        >
                          <item.ic size={18} strokeWidth={1.8} color={item.iconColor} />
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[14.5px] text-ink">{item.label}</p>
                          <p className="text-[12.5px] text-ink-3 mt-0.5">{item.sub}</p>
                        </div>
                        <ChevronRight
                          size={16}
                          strokeWidth={2}
                          className="text-ink-4 shrink-0 group-hover:text-primary transition-colors"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              {/* Preferences — language */}
              <div>
                <p className="text-[10.5px] font-extrabold tracking-[0.16em] uppercase text-ink-3 mb-2.5 px-1">Preferences</p>
                <div className="bg-white rounded-[22px] overflow-hidden p-5 flex items-center gap-4" style={{ border: '1px solid var(--color-line)' }}>
                  <span className="w-10 h-10 rounded-[11px] grid place-items-center shrink-0" style={{ backgroundColor: '#E8F5E9' }}>
                    <Globe size={18} strokeWidth={1.8} color="#1B5E20" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[14.5px] text-ink">Language</p>
                    <p className="text-[12.5px] text-ink-3 mt-0.5">Show product names in Hindi where available</p>
                  </div>
                  <div className="flex bg-[#F5F6F2] rounded-xl p-1 gap-1 shrink-0">
                    {[['en', 'EN'], ['hi', 'हिं']].map(([code, label]) => (
                      <button
                        key={code}
                        onClick={() => chooseLang(code)}
                        className={`h-9 px-3.5 rounded-[9px] font-bold text-[13px] transition-all ${lang === code ? 'bg-white text-primary shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_var(--color-line)]' : 'text-ink-3'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Shell>
  );
}
