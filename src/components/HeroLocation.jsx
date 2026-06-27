'use client';

import Link from 'next/link';
import { MapPin, ChevronDown } from 'lucide-react';
import { useAppSelector } from '@/redux/hooks';

/**
 * "Deliver to …" pill for the home hero — shows the currently selected
 * delivery location (from the location slice) and links to the picker.
 * Falls back to a prompt when nothing has been chosen yet.
 */
export default function HeroLocation() {
  const address = useAppSelector((s) => s.location.address);
  const label = address?.label || address?.line1 || null;

  return (
    <Link
      href="/select-location"
      className="group inline-flex items-center gap-2 self-start mb-4 pl-2 pr-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm hover:bg-white/15 hover:border-white/35 transition-colors max-w-full"
    >
      <span className="w-6 h-6 rounded-full bg-accent-warm/20 text-accent-warm grid place-items-center shrink-0">
        <MapPin size={13} strokeWidth={2.4} />
      </span>
      <span className="flex items-baseline gap-1.5 min-w-0">
        <span className="text-[10px] font-bold tracking-widest uppercase text-white/60 shrink-0">Deliver to</span>
        <span className="text-[13px] font-semibold text-white truncate">
          {label || 'Select your location'}
        </span>
      </span>
      <ChevronDown size={14} strokeWidth={2.5} className="text-white/60 shrink-0 group-hover:text-white" />
    </Link>
  );
}
