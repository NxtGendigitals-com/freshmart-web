'use client';

import Link from 'next/link';
import { categoryIcon } from '@/lib/categoryAssets';
import { useAvailability } from '@/lib/availabilityContext';

/**
 * Hero quick-access category chips. Shows only the categories that vendors
 * actually have available nearby (gated by the shared AvailabilityProvider),
 * not the full catalog. Falls back to the full list until availability loads
 * so the chips aren't empty on first paint.
 */
export default function HeroCategoryChips({ categories = [] }) {
  const { availableSlugs, loaded } = useAvailability();
  const cats = (loaded
    ? categories.filter((c) => availableSlugs.has(String(c.slug).toLowerCase()))
    : categories
  ).slice(0, 6);

  if (cats.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {cats.map((c) => (
        <Link
          key={c.slug}
          href={`/browse?category=${c.slug}`}
          className="h-9 pl-1.5 pr-3.5 rounded-full bg-white/15 border border-white/25 text-[12px] font-semibold text-white hover:bg-white/25 hover:border-white/40 transition-colors inline-flex items-center gap-1.5 leading-none capitalize"
        >
          <span className="w-6 h-6 rounded-full bg-white/90 grid place-items-center overflow-hidden shrink-0">
            <img src={categoryIcon(c)} alt="" className="w-4 h-4 object-contain" />
          </span>
          {c.name}
        </Link>
      ))}
    </div>
  );
}
