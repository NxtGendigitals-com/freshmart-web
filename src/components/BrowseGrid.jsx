'use client';

import Link from 'next/link';
import { Filter, SlidersHorizontal, Store } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';
import { useAvailability } from '@/lib/availabilityContext';

/**
 * Location-aware browse grid. Renders the category tiles (gated by what's
 * actually available nearby) and the product grid from the shared
 * AvailabilityProvider fetch, so it never shows products from offline /
 * out-of-range vendors.
 */
export default function BrowseGrid({ category, categories = [] }) {
  const { products, availableSlugs, loading, loaded } = useAvailability();

  const visibleCats = categories.filter((c) => availableSlugs.has(String(c.slug).toLowerCase()));
  const list = category ? products.filter((p) => p.category === category) : products;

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
        <button className="inline-flex items-center gap-2 h-10 px-3.5 rounded-[10px] border border-line bg-white text-[13px] font-semibold hover:border-ink-3"><Filter size={14} /> Filters</button>
        <button className="inline-flex items-center gap-2 h-10 px-3.5 rounded-[10px] border border-line bg-white text-[13px] font-semibold hover:border-ink-3"><SlidersHorizontal size={14} /> Sort: Recommended</button>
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
