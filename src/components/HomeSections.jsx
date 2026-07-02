'use client';

import Link from 'next/link';
import { ArrowUpRight, Store } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';
import { useAvailability } from '@/lib/availabilityContext';

/* Section header — mirrors the one in app/page.js so spacing/type match. */
function SectionHead({ eyebrow, title, sub, link, color = 'text-primary' }) {
  return (
    <div className="flex items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-7">
      <div className="min-w-0">
        {eyebrow && (
          <span className={`text-[10px] sm:text-[10.5px] font-extrabold tracking-[0.18em] uppercase ${color} inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-px before:bg-current mb-2 sm:mb-3`}>
            {eyebrow}
          </span>
        )}
        <h2 className="font-serif font-medium text-[24px] sm:text-[42px] leading-[1.05] tracking-tight">{title}</h2>
        {sub && <p className="text-[13px] sm:text-[14.5px] text-ink-3 mt-1.5 sm:mt-2 max-w-[540px] leading-[1.55]">{sub}</p>}
      </div>
      {link && (
        <Link href={link.href} className="shrink-0 inline-flex items-center gap-1 sm:gap-1.5 text-[12px] sm:text-[13px] font-bold text-primary group whitespace-nowrap border-b-0 sm:border-b-2 border-primary/30 hover:border-primary pb-0 sm:pb-1">
          <span className="hidden xs:inline">{link.label}</span>
          <span className="xs:hidden">See all</span>
          <ArrowUpRight size={14} strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </div>
  );
}

/**
 * "No vendors online" — shown only once a real (non-error) fetch has resolved
 * with zero available products. Mirrors the mobile home screen's empty state.
 */
export function NoVendorsBanner() {
  const { loaded, availableSlugs } = useAvailability();
  if (!loaded || availableSlugs.size > 0) return null;
  return (
    <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-12 sm:py-16">
      <div className="max-w-[520px] mx-auto text-center bg-white border border-line rounded-[28px] p-10 sm:p-14">
        <span className="w-16 h-16 rounded-full bg-tint grid place-items-center mx-auto mb-5">
          <Store size={30} className="text-primary" strokeWidth={1.6} />
        </span>
        <h2 className="font-serif font-semibold text-[24px] sm:text-[28px] tracking-tight">No vendors online right now</h2>
        <p className="text-[14px] text-ink-3 mt-2.5 leading-[1.55]">
          When a vendor in your area comes online, products and categories will appear here automatically.
        </p>
      </div>
    </section>
  );
}

/* Only render categories that actually have products available nearby. */
export function HomeCategories({ categories = [] }) {
  const { availableSlugs, loading } = useAvailability();
  const visible = categories
    .filter((c) => availableSlugs.has(String(c.slug).toLowerCase()))
    .slice(0, 8);
  if (loading || visible.length === 0) return null;

  return (
    <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14">
      <SectionHead
        eyebrow="Shop by aisle"
        title={<>Pick a <em className="italic text-primary">category</em></>}
        sub="Real produce, real pantry — no filler. Curated by people who actually cook."
        link={{ href: '/browse', label: 'All categories' }}
      />
      <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        {visible.map((c) => {
          const asset = categoryAsset(c.slug);
          return (
            <Link key={c.slug} href={`/browse?category=${c.slug}`} className="group relative rounded-[20px] border border-line aspect-square p-4 flex flex-col items-center justify-center text-center hover:-translate-y-1 transition-transform overflow-hidden" style={{ backgroundColor: asset.bg }}>
              <img src={categoryIcon(c)} alt="" loading="lazy" className="w-[55%] sm:w-[58%] h-auto object-contain transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
              <span className="font-bold text-[13px] sm:text-[14px] mt-2 capitalize">{c.name}</span>
              {c.count != null && (
                <span className="text-[10.5px] text-ink-3 font-semibold mt-0.5">{c.count} items</span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* "Picked this morning" — vegetables, preferring ones with real photos. */
export function HomeHarvest() {
  const { products, loading } = useAvailability();
  const veggies = products.filter((p) => p.category === 'vegetables');
  const withImages = veggies.filter((p) => p.coverImage);
  const harvest = (withImages.length >= 3 ? withImages : veggies).slice(0, 8);
  if (loading || harvest.length === 0) return null;

  return (
    <section className="w-full py-10 sm:py-14 bg-white border-y border-line">
      <div className="px-4 sm:px-6 lg:px-12 xl:px-16">
        <SectionHead
          eyebrow="Today's harvest"
          title={<>Picked this <em className="italic text-primary">morning</em></>}
          sub="Off the field a few hours ago — limited stock, won't last till tomorrow."
          link={{ href: '/browse', label: 'See all' }}
        />
      </div>
      <div className="-mx-0 overflow-x-auto no-scrollbar">
        <div className="flex gap-4 px-4 sm:px-6 lg:px-12 xl:px-16 pt-3 pb-8">
          {harvest.map((p) => (
            <div key={p.id} className="shrink-0 w-[200px] sm:w-[220px]">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Bestsellers — vegetables + fruits available nearby. */
export function HomeBestsellers() {
  const { products, loading } = useAvailability();
  const veg    = products.filter((p) => p.category === 'vegetables');
  const fruits = products.filter((p) => p.category === 'fruits');
  const bestsellers = [...veg, ...fruits].slice(0, 10);
  if (loading || bestsellers.length === 0) return null;

  return (
    <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14 bg-bg">
      <SectionHead
        eyebrow="Bestsellers"
        title={<>Loved by the <em className="italic text-primary">neighbourhood</em></>}
        sub="What 42k+ households are reordering this week."
        link={{ href: '/browse', label: 'See all' }}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        {bestsellers.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
