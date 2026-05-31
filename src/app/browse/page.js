import Link from 'next/link';
import { ArrowRight, Filter, SlidersHorizontal } from 'lucide-react';
import Shell from '@/components/Shell';
import ProductCard from '@/components/ProductCard';
import { getCategories, getProducts } from '@/lib/products';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';

export default async function BrowsePage({ searchParams }) {
  const sp = await searchParams;
  const rawCategory = sp?.category;
  const category = rawCategory ? String(rawCategory).toLowerCase() : undefined;
  const [all, categories] = await Promise.all([getProducts({ category }), getCategories()]);
  const tile = category ? categories.find((c) => String(c.slug).toLowerCase() === category) : null;

  return (
    <Shell withRail>
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {category ? (() => {
          const asset = categoryAsset(category);
          const iconSrc = categoryIcon(tile || category);
          return (
            <div className="rounded-[24px] p-6 sm:p-10 mb-8 border border-cream-2 flex items-center gap-5" style={{ backgroundColor: asset.bg }}>
              <img src={iconSrc} alt="" loading="lazy" className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0" />
              <div className="min-w-0">
                <h1 className="font-serif font-semibold text-[28px] sm:text-[44px] tracking-tight capitalize truncate">{tile?.name || category}</h1>
                <p className="text-[13.5px] sm:text-[14.5px] text-ink-2 mt-1.5 max-w-[520px]">{all.length} fresh items, sourced from nearby farms.</p>
              </div>
            </div>
          );
        })() : (
          <div className="mb-8">
            <span className="text-[11.5px] font-extrabold tracking-widest uppercase text-primary inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-[1.5px] before:bg-primary">Browse the aisles</span>
            <h1 className="font-serif font-semibold text-[36px] sm:text-[44px] tracking-tight mt-1.5">Everything we stock.</h1>
            <p className="text-[14.5px] text-ink-3 max-w-[560px] mt-2 leading-[1.5]">Pick a category, filter by farm, or browse the whole shop.</p>
          </div>
        )}

        {!category && categories.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3.5 mb-12">
            {categories.map((c) => {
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
          <span className="ml-auto text-[13px] text-ink-3">{all.length} items</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {all.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </main>
    </Shell>
  );
}
