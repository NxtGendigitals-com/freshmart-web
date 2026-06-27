import Shell from '@/components/Shell';
import BrowseGrid from '@/components/BrowseGrid';
import { getCategories } from '@/lib/products';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';

export default async function BrowsePage({ searchParams }) {
  const sp = await searchParams;
  const rawCategory = sp?.category;
  const category = rawCategory ? String(rawCategory).toLowerCase() : undefined;
  // Category metadata is location-independent; the products + availability
  // gating come from the client-side AvailabilityProvider via <BrowseGrid>.
  const categories = await getCategories();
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
                <p className="text-[13.5px] sm:text-[14.5px] text-ink-2 mt-1.5 max-w-[520px]">Fresh items from vendors online near you.</p>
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

        <BrowseGrid category={category} categories={categories} />
      </main>
    </Shell>
  );
}
