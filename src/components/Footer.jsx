import Link from 'next/link';
import { ArrowRight, BadgeCheck, Mail, Phone } from 'lucide-react';
import Logo from './Logo';
import GetAppLinks from './GetAppLinks';
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from '@/lib/contact';

const LINK_GROUPS = [
  {
    title: 'Shop',
    links: [
      { label: 'Browse all', href: '/browse' },
      { label: 'Search products', href: '/search' },
      { label: 'Wishlist', href: '/wishlist' },
      { label: 'Cart', href: '/cart' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Profile', href: '/profile' },
      { label: 'Orders', href: '/orders' },
      { label: 'Addresses', href: '/saved-addresses' },
      { label: 'Promo codes', href: '/promo-codes' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help centre', href: '/help-support' },
      { label: 'FAQs', href: '/faq' },
      { label: 'Refunds & returns', href: '/refund-policy' },
      { label: 'Shipping & delivery', href: '/shipping-policy' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-[#082E16] text-white border-t-4 border-accent-warm">
      <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 pt-12 sm:pt-14 pb-[calc(104px+env(safe-area-inset-bottom))] lg:pb-9">
        <div className="grid lg:grid-cols-[1.25fr_0.9fr] gap-8 lg:gap-14 pb-10 sm:pb-12 border-b border-white/12">
          <div className="max-w-[760px]">
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.16em] uppercase text-accent-warm">
              <BadgeCheck size={14} strokeWidth={2.4} />
              Fresh market open daily
            </span>
            <h2 className="mt-3 font-serif font-medium text-[32px] sm:text-[48px] lg:text-[56px] leading-[1.02] tracking-tight">
              Fill the fridge with food that still feels close to the field.
            </h2>
            <p className="mt-4 max-w-[560px] text-[14px] sm:text-[15px] leading-[1.7] text-white/72">
              Daily essentials, seasonal produce, and pantry staples routed from nearby partners to your door.
            </p>
          </div>

          <div className="lg:pt-2">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-white/12 bg-white/12">
              {[
                ['10 min', 'avg delivery'],
                ['12', 'nearby farms'],
                ['24/7', 'order support'],
                ['100%', 'quality promise'],
              ].map(([value, label]) => (
                <div key={label} className="bg-[#0B371B] p-4 sm:p-5">
                  <div className="font-serif text-[28px] sm:text-[34px] leading-none text-accent-warm">{value}</div>
                  <div className="mt-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/52">{label}</div>
                </div>
              ))}
            </div>
            <Link
              href="/browse"
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-accent-warm px-5 text-[14px] font-extrabold text-primary-d shadow-[inset_0_-3px_0_rgba(15,61,19,0.28)] transition hover:brightness-105 sm:w-fit"
            >
              Start shopping
              <ArrowRight size={17} strokeWidth={2.6} />
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-10 sm:py-12 lg:grid-cols-[0.95fr_1.45fr_0.7fr] lg:gap-14">
          <div>
            <Logo white />
            <p className="mt-5 max-w-[330px] text-[13.5px] leading-[1.7] text-white/68">
              Harda&apos;s quick grocery market for fresher produce, calmer replenishment, and cleaner last-mile delivery.
            </p>

            <div className="mt-6 space-y-3 text-[13px] text-white/72">
              <a href="mailto:info@khetanmart.com" className="flex items-center gap-2.5 hover:text-accent-warm">
                <Mail size={15} strokeWidth={2.2} className="text-accent-warm" />
                info@khetanmart.com
              </a>
              <a href={SUPPORT_PHONE_HREF} className="flex items-center gap-2.5 hover:text-accent-warm">
                <Phone size={15} strokeWidth={2.2} className="text-accent-warm" />
                {SUPPORT_PHONE}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {LINK_GROUPS.map((group) => (
              <div key={group.title}>
                <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/48">{group.title}</h4>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-[13.5px] text-white/78 transition hover:text-accent-warm">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div>
            <GetAppLinks />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/12 pt-6 text-[12px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Khetan Foods</span>
          <span className="font-mono text-[11px]">FSSAI 10020043000123 · Harda, M.P.</span>
          <span className="flex items-center gap-2">
            <Link href="/privacy-policy" className="hover:text-accent-warm">Privacy</Link>
            <span aria-hidden="true">·</span>
            <Link href="/terms" className="hover:text-accent-warm">Terms</Link>
            <span aria-hidden="true">·</span>
            <Link href="/cookies" className="hover:text-accent-warm">Cookies</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
