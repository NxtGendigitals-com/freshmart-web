import Link from 'next/link';
import { Clock, MapPin, Phone, Sparkles } from 'lucide-react';
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from '@/lib/contact';

export default function TopBar({ message }) {
  return (
    <div className="hidden sm:block bg-primary-d text-white text-[12px] tracking-wide">
      <div className="w-full px-6 lg:px-12 xl:px-16 py-2 flex items-center justify-between gap-6">
        <div className="flex items-center gap-5 overflow-hidden">
          <span className="flex items-center gap-1.5"><span className="pulse-dot" /><span className="opacity-95 truncate">{message || 'Riders online · delivering to Indiranagar in 9 min'}</span></span>
          <span className="hidden lg:inline-flex items-center gap-1.5 opacity-80"><Clock size={12} /> Open · 6 AM – 12 AM</span>
          <span className="hidden xl:inline-flex items-center gap-1.5 opacity-80"><MapPin size={12} /> Picked 5:32 AM · Devgad</span>
        </div>
        <div className="hidden sm:flex items-center gap-6 opacity-85">
          <Link href="/orders" className="hover:opacity-100">Track order</Link>
          <a href={SUPPORT_PHONE_HREF} className="hover:opacity-100 inline-flex items-center gap-1.5"><Phone size={11} /> {SUPPORT_PHONE}</a>
          <a href="#" className="hidden md:inline-flex items-center gap-1.5 hover:opacity-100"><Sparkles size={11} className="text-accent-warm" /> Become a vendor</a>
        </div>
      </div>
    </div>
  );
}
