'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Filter, SlidersHorizontal, Store } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';
import { useAvailability } from '@/lib/availabilityContext';

// Sort is a view concern, so these stay static (not fetched). Applied to the
// already location-filtered product list.
const SORTS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price-asc',   label: 'Price: Low to High' },
  { id: 'price-desc',  label: 'Price: High to Low' },
  { id: 'rating',      label: 'Rating' },
  { id: 'fastest',     label: 'Fastest delivery' },
];

function sortProducts(list, sort) {
  const arr = [...list];
  switch (sort) {
    case 'price-asc':  return arr.sort((a, b) => (a.price || 0) - (b.price || 0));
    case 'price-desc': return arr.sort((a, b) => (b.price || 0) - (a.price || 0));
    case 'rating':     return arr.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
    case 'fastest':    return arr.sort((a, b) => (parseInt(a.time) || 999) - (parseInt(b.time) || 999));
    default:           return arr; // recommended → backend order
  }
}

/**
 * Location-aware browse grid. Renders the category tiles (gated by what's
 * actually available nearby) and the product grid from the shared
 * AvailabilityProvider fetch, so it never shows products from offline /
 * out-of-range vendors.
 */
export default function BrowseGrid({ category, categories = [] }) {
  const { products, availableSlugs, loading, loaded } = useAvailability();
  const [sort, setSort] = useState('recommended');
  const [openMenu, setOpenMenu] = useState(null); // 'filters' | 'sort' | null

  // Only categories vendors actually have available nearby — not the full list.
  const visibleCats = categories.filter((c) => availableSlugs.has(String(c.slug).toLowerCase()));
  const list = sortProducts(
    category ? products.filter((p) => p.category === category) : products,
    sort,
  );

  // No vendors online at all → honest empty state (mirrors the app).
  if (loaded && availableSlugs.size === 0) {
    return (
      <div className="max-w-[520px] mx-auto text-center bg-white border border-line rounded-[28px] p-10 sm:p-14 my-6">
        <span className="w-16 h-16 rounded-full bg-tint grid place-items-center mx-auto mb-5">
          <Store size={30} className="text-primary" strokeWidth={1.6} />
        </span>
        <h2 className="font-serif font-semibold text-[24px] sm:text-[28px] tracking-tight">No vendors online right now</h2>
        <p className="text-[14px] text-ink-3 mt-2.5 leading-[1.55]">
          When a vendor in your area comes online, products will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <>
      {!category && visibleCats.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3.5 mb-12">
          {visibleCats.map((c) => {
            const asset = categoryAsset(c.slug);
            return (
              <Link key={c.slug} href={`/browse?category=${c.slug}`} className="aspect-[1/1.1] rounded-[18px] p-4 flex flex-col items-center justify-center text-center hover:-translate-y-1 transition-transform border border-line" style={{ backgroundColor: asset.bg }}>
                <img src={categoryIcon(c)} alt="" loading="lazy" className="w-20 h-20 sm:w-24 sm:h-24 object-contain transition-transform duration-300 hover:scale-110" />
                <div className="mt-3">
                  <div className="font-extrabold text-[15px] tracking-tight capitalize">{c.name}</div>
                  {c.count != null && <div className="text-[11px] text-ink-3 font-semibold">{c.count} items</div>}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        {/* Filters — categories available from vendors nearby (not the full list) */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu((m) => (m === 'filters' ? null : 'filters'))}
            className={`inline-flex items-center gap-2 h-10 px-3.5 rounded-[10px] border bg-white text-[13px] font-semibold hover:border-ink-3 ${category ? 'border-primary text-primary' : 'border-line'}`}
          >
            <Filter size={14} /> Filters{category ? ' · 1' : ''}
          </button>
          {openMenu === 'filters' && (
            <>
              <button className="fixed inset-0 z-20 cursor-default" onClick={() => setOpenMenu(null)} aria-label="Close" />
              <div className="absolute top-full left-0 mt-2 w-60 max-h-[60vh] overflow-y-auto bg-white border border-line rounded-[14px] shadow-xl z-30 p-2">
                <div className="text-[10.5px] font-extrabold tracking-widest uppercase text-ink-3 px-2 py-1.5">Category</div>
                <Link href="/browse" onClick={() => setOpenMenu(null)} className={`flex items-center justify-between px-2 py-2 rounded-lg text-[13.5px] font-semibold hover:bg-line-2 ${!category ? 'text-primary' : 'text-ink'}`}>
                  All{!category && <Check size={15} />}
                </Link>
                {visibleCats.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/browse?category=${c.slug}`}
                    onClick={() => setOpenMenu(null)}
                    className={`flex items-center justify-between gap-2 px-2 py-2 rounded-lg text-[13.5px] font-semibold capitalize hover:bg-line-2 ${category === c.slug ? 'text-primary' : 'text-ink'}`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <img src={categoryIcon(c)} alt="" loading="lazy" className="w-5 h-5 object-contain shrink-0" />
                      <span className="truncate">{c.name}</span>
                    </span>
                    {category === c.slug && <Check size={15} className="shrink-0" />}
                  </Link>
                ))}
                {visibleCats.length === 0 && (
                  <div className="px-2 py-2 text-[12.5px] text-ink-3">No categories available nearby</div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sort — static view options applied to the loaded products */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu((m) => (m === 'sort' ? null : 'sort'))}
            className="inline-flex items-center gap-2 h-10 px-3.5 rounded-[10px] border border-line bg-white text-[13px] font-semibold hover:border-ink-3"
          >
            <SlidersHorizontal size={14} /> Sort: {SORTS.find((s) => s.id === sort)?.label}
          </button>
          {openMenu === 'sort' && (
            <>
              <button className="fixed inset-0 z-20 cursor-default" onClick={() => setOpenMenu(null)} aria-label="Close" />
              <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-line rounded-[14px] shadow-xl z-30 p-2">
                {SORTS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => { setSort(s.id); setOpenMenu(null); }}
                    className={`w-full text-left flex items-center justify-between px-2 py-2 rounded-lg text-[13.5px] font-semibold hover:bg-line-2 ${sort === s.id ? 'text-primary' : 'text-ink'}`}
                  >
                    {s.label}{sort === s.id && <Check size={15} />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <span className="ml-auto text-[13px] text-ink-3">{loading ? 'Loading…' : `${list.length} items`}</span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-[20px] bg-line-2 animate-pulse" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="bg-white border border-line rounded-[24px] p-12 text-center">
          <h2 className="font-serif font-semibold text-[22px]">Nothing here right now</h2>
          <p className="text-ink-3 mt-1.5">
            No {category ? `${category} ` : ''}items available from vendors online near you.{' '}
            <Link href="/browse" className="text-primary font-bold">Browse everything →</Link>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
