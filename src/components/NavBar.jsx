'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, ChevronDown, Heart, LogOut, MapPin, Menu, Package, Search, ShoppingCart, User, X } from 'lucide-react';
import Logo from './Logo';
import { useAppSelector } from '@/redux/hooks';
import { selectCartCount, selectCartSubtotal } from '@/redux/slices/cartSlice';

export default function NavBar() {
  const router = useRouter();
  const cartCount    = useAppSelector(selectCartCount);
  const cartSubtotal = useAppSelector(selectCartSubtotal);
  const address      = useAppSelector((s) => s.location.address);
  const user         = useAppSelector((s) => s.auth.user);

  const locLabel = address?.label || address?.line1 || 'Select your location';
  const [menuOpen, setMenuOpen] = useState(false);

  // Lock scroll when the mobile drawer is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  // CmdK / Ctrl+K opens search
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        router.push('/search');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [router]);

  return (
    <>
    <header className="bg-white border-b border-line sticky top-0 z-40 backdrop-blur-sm bg-white/95">
      {/* ============ DESKTOP / TABLET ============ */}
      <div className="hidden lg:grid w-full h-[78px] px-6 lg:px-12 xl:px-16 grid-cols-[auto_auto_1fr_auto] gap-4 xl:gap-6 items-center">
        <Logo />

        <button
          onClick={() => router.push('/select-location')}
          className="flex items-center gap-2.5 px-3.5 py-2.5 border border-line rounded-xl bg-white hover:border-[#d8dcd9] min-w-[180px] xl:min-w-[240px] max-w-[280px] text-left"
        >
          <span className="w-6 h-6 rounded-full bg-tint text-primary grid place-items-center shrink-0">
            <MapPin size={13} strokeWidth={2.4} />
          </span>
          <div className="flex flex-col leading-none min-w-0">
            <span className="text-[10.5px] font-bold tracking-widest uppercase text-ink-3">Deliver to</span>
            <span className="text-[14px] font-semibold mt-0.5 flex items-center gap-1.5 text-ink min-w-0">
              <span className="truncate">{locLabel}</span>
              <span className="text-[10.5px] font-extrabold bg-primary text-white! px-1.5 py-px rounded shrink-0">10 MIN</span>
            </span>
          </div>
          <ChevronDown size={14} strokeWidth={2.5} className="ml-auto text-ink-4" />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = e.currentTarget.q.value.trim();
            router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
          }}
          className="flex items-center gap-3 bg-[#F5F6F2] border-[1.5px] border-transparent rounded-[14px] px-4 h-[50px] hover:bg-white hover:border-primary focus-within:bg-white focus-within:border-primary transition-all w-full min-w-0"
        >
          <Search size={18} className="text-ink-3 shrink-0" />
          <input
            name="q"
            placeholder="Search 'alphonso mango', 'paneer', 'atta'…"
            className="flex-1 min-w-0 bg-transparent outline-none text-[15px] placeholder:text-ink-3"
          />
          <span className="text-[11px] text-ink-3 border border-line rounded-md px-1.5 py-0.5 font-mono hidden sm:inline select-none">{'⌘K'}</span>
        </form>

        <div className="flex items-center gap-2.5">
          <Link href={user ? '/profile' : '/login'} aria-label="Account" className="w-[46px] h-[46px] rounded-xl border border-line bg-white grid place-items-center hover:border-[#cdd2cf]">
            <User size={20} strokeWidth={1.8} />
          </Link>
          <Link href="/wishlist" aria-label="Wishlist" className="w-[46px] h-[46px] rounded-xl border border-line bg-white grid place-items-center hover:border-[#cdd2cf]">
            <Heart size={20} strokeWidth={1.8} />
          </Link>
          <Link href={user ? '/notifications' : '/login'} aria-label="Notifications" className="w-[46px] h-[46px] rounded-xl border border-line bg-white grid place-items-center hover:border-[#cdd2cf]">
            <Bell size={20} strokeWidth={1.8} />
          </Link>
          <Link href="/cart" className="h-[46px] px-4 rounded-xl bg-primary text-white! font-bold text-[13.5px] flex items-center gap-2.5" style={{ boxShadow: 'inset 0 -2px 0 var(--color-primary-d)' }}>
            <ShoppingCart size={18} strokeWidth={2} className="text-white!" />
            <span className="text-white!">Cart</span>
            {cartCount > 0 && (
              <span className="bg-white/25 px-2 py-0.5 rounded-full text-[11.5px] font-extrabold text-white!">
                {cartCount} · ₹{cartSubtotal}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* ============ MOBILE ============ */}
      <div className="lg:hidden">
        <div className="flex items-center gap-3 px-4 h-[56px]">
          <button onClick={() => setMenuOpen(true)} aria-label="Menu" className="w-10 h-10 rounded-xl grid place-items-center hover:bg-line-2">
            <Menu size={22} />
          </button>
          <Logo size="sm" />
          <Link href="/wishlist" aria-label="Wishlist" className="ml-auto w-10 h-10 rounded-xl grid place-items-center hover:bg-line-2">
            <Heart size={20} strokeWidth={1.9} />
          </Link>
          <Link href={user ? '/notifications' : '/login'} aria-label="Notifications" className="w-10 h-10 rounded-xl grid place-items-center hover:bg-line-2">
            <Bell size={20} strokeWidth={1.9} />
          </Link>
        </div>

        {/* Search row (always visible on mobile) */}
        <div className="px-4 pb-2.5 flex items-center gap-2">
          <button
            onClick={() => router.push('/select-location')}
            className="flex items-center gap-1.5 h-[44px] px-3 border border-line rounded-xl bg-white shrink-0 max-w-[42%]"
          >
            <MapPin size={14} className="text-primary shrink-0" />
            <span className="text-[12px] font-bold truncate">{locLabel}</span>
            <ChevronDown size={12} strokeWidth={2.4} className="text-ink-4 shrink-0" />
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = e.currentTarget.q.value.trim();
              router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
            }}
            className="flex-1 flex items-center gap-2 bg-[#F5F6F2] rounded-xl px-3 h-[44px] min-w-0 focus-within:bg-white focus-within:border focus-within:border-primary"
          >
            <Search size={16} className="text-ink-3 shrink-0" />
            <input
              name="q"
              placeholder="Search products…"
              className="flex-1 bg-transparent outline-none text-[13px] placeholder:text-ink-3 min-w-0"
            />
          </form>
        </div>
      </div>
    </header>

      {/* ============ MOBILE DRAWER ============ */}
      {menuOpen && (
        <>
          <div className="lg:hidden fixed inset-0 z-50 bg-ink/55 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside className="lg:hidden fixed inset-y-0 left-0 z-50 w-[86%] max-w-[360px] bg-white shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-line">
              <Logo size="sm" />
              <button onClick={() => setMenuOpen(false)} className="w-10 h-10 rounded-xl grid place-items-center hover:bg-line-2"><X size={20} /></button>
            </div>

            {user ? (
              <Link href="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 p-4 m-3 bg-tint border border-tint-2 rounded-2xl">
                <span className="w-12 h-12 rounded-xl bg-primary text-white! grid place-items-center font-serif font-extrabold text-[18px]">{(user.name || '?')[0]}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[14px] truncate">{user.name}</div>
                  <div className="text-[12px] text-ink-3 truncate">{user.email || user.phone}</div>
                </div>
                <ChevronDown size={14} className="-rotate-90 text-ink-3" />
              </Link>
            ) : (
              <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-shadow mx-3 mt-3 h-12 rounded-xl bg-primary text-white! grid place-items-center font-extrabold text-[13.5px]">
                Sign in / Create account
              </Link>
            )}

            <nav className="p-3 space-y-1">
              {[
                { href: '/', label: 'Home',        ic: User },
                { href: '/browse',  label: 'Browse products', ic: Search },
                { href: '/cart',    label: `Cart${cartCount ? ` · ${cartCount}` : ''}`, ic: ShoppingCart },
                { href: '/orders',  label: 'My orders',        ic: Package },
                { href: '/wishlist',label: 'Wishlist',         ic: Heart },
                { href: '/notifications', label: 'Notifications', ic: Bell },
                { href: '/saved-addresses', label: 'Saved addresses', ic: MapPin },
                { href: '/promo-codes', label: 'Promo codes', ic: Heart },
                { href: '/help-support', label: 'Help & support', ic: Bell },
                { href: '/legal', label: 'Privacy & terms', ic: User },
              ].map((i) => (
                <Link key={i.href} href={i.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 p-3 rounded-xl hover:bg-line-2">
                  <span className="w-9 h-9 rounded-lg bg-cream grid place-items-center text-ink-2"><i.ic size={16} /></span>
                  <span className="font-semibold text-[14px]">{i.label}</span>
                </Link>
              ))}
            </nav>
          </aside>
        </>
      )}
    </>
  );
}
