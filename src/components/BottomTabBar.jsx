'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Grid2x2, Home, Package, ShoppingCart, User } from 'lucide-react';
import { useAppSelector } from '@/redux/hooks';
import { selectCartCount } from '@/redux/slices/cartSlice';

const TABS = [
  { href: '/',        label: 'Home',    ic: Home,    match: (p) => p === '/' },
  { href: '/browse',  label: 'Browse',  ic: Grid2x2, match: (p) => p.startsWith('/browse') || p.startsWith('/search') || p.startsWith('/product') },
  { href: '/cart',    label: 'Cart',    ic: ShoppingCart, match: (p) => p.startsWith('/cart') || p.startsWith('/checkout'), badge: true },
  { href: '/orders',  label: 'Orders',  ic: Package, match: (p) => p.startsWith('/orders') || p.startsWith('/track') },
  { href: '/profile', label: 'Profile', ic: User,    match: (p) => p.startsWith('/profile') || p.startsWith('/wishlist') || p.startsWith('/saved-addresses') || p.startsWith('/notifications') || p.startsWith('/help-support') || p.startsWith('/promo-codes') },
];

export default function BottomTabBar() {
  const pathname = usePathname() || '/';
  const cartCount = useAppSelector(selectCartCount);

  // Hide on auth/onboarding screens where the tabs would just be confusing.
  if (pathname.startsWith('/login') || pathname.startsWith('/select-location')) return null;

  return (
    <nav
      aria-label="Primary"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-3 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 pointer-events-none"
    >
      <div className="pointer-events-auto bg-ink text-white rounded-[22px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.4)] mx-auto max-w-[640px] grid grid-cols-5 h-[64px]">
        {TABS.map((t) => {
          const active = t.match(pathname);
          const Ic = t.ic;
          return (
            <Link key={t.href} href={t.href} className="relative flex flex-col items-center justify-center gap-1">
              {active && <span className="absolute top-1.5 w-3.5 h-[3px] rounded-full bg-accent-warm" />}
              <span className="relative">
                <Ic size={22} strokeWidth={active ? 2.4 : 1.8} className={active ? 'text-white' : 'text-ink-4'} fill={active && t.label === 'Home' ? 'white' : 'transparent'} />
                {t.badge && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px] font-extrabold grid place-items-center border-2 border-ink">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </span>
              <span className={`text-[10px] font-bold tracking-wide ${active ? 'text-white' : 'text-ink-4'}`}>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
