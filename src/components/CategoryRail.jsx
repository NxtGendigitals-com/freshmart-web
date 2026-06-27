'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { getCategories } from '@/lib/products';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';
import { useAvailability } from '@/lib/availabilityContext';

export default function CategoryRail() {
  return (
    <Suspense fallback={<div className="bg-white border-b border-line h-[52px]" />}>
      <CategoryRailInner />
    </Suspense>
  );
}

function CategoryRailInner() {
  const sp = useSearchParams();
  const pathname = usePathname();
  const active = sp.get('category') || (pathname === '/' ? 'all' : null);
  const { availableSlugs, loaded } = useAvailability();
  const [allCats, setAllCats] = useState([]);

  useEffect(() => {
    let cancelled = false;
    getCategories().then((list) => {
      if (cancelled || !list?.length) return;
      setAllCats(list);
    });
    return () => { cancelled = true; };
  }, []);

  // Once availability is known, only show aisles that actually have products
  // nearby. Before that, show all so the rail isn't empty on first paint.
  const filtered = loaded
    ? allCats.filter((c) => availableSlugs.has(String(c.slug).toLowerCase()))
    : allCats;
  const cats = allCats.length ? [{ slug: 'all', name: 'All', icon: null }, ...filtered] : [];

  if (cats.length === 0) return <div className="bg-white border-b border-line h-[52px]" />;

  return (
    <nav className="bg-white border-b border-line">
      <div className="w-full px-6 lg:px-12 xl:px-16 py-3.5 flex gap-2 overflow-x-auto no-scrollbar">
        {cats.map((c) => {
          const isActive = active === c.slug;
          const href = c.slug === 'all' ? '/browse' : `/browse?category=${c.slug}`;
          const asset = categoryAsset(c.slug);
          const iconSrc = c.slug === 'all' ? null : categoryIcon(c);
          return (
            <Link
              key={c.slug}
              href={href}
              className={`shrink-0 flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-full border text-[13.5px] font-semibold transition-all ${
                isActive ? 'bg-primary text-white! border-primary' : 'bg-white text-ink-2 border-line hover:bg-line-2'
              }`}
            >
              <span className="w-6 h-6 rounded-full grid place-items-center overflow-hidden shrink-0" style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : asset.bg }}>
                {iconSrc
                  ? <img src={iconSrc} alt="" loading="lazy" className="w-4 h-4 object-contain" />
                  : <span className="text-[12px]">★</span>}
              </span>
              <span className="capitalize">{c.name}</span>
              {c.count != null && !isActive && (
                <span className="text-ink-3 font-medium text-[11.5px]">{c.count}</span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
