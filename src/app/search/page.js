'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { Search, X } from 'lucide-react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import ProductCard from '@/components/ProductCard';
import { getProducts, getCategories } from '@/lib/products';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';
import { useAvailability } from '@/lib/availabilityContext';

const RECENT   = ['Alphonso mango', 'Coriander', 'Sourdough', 'Farm milk'];
const TRENDING = ['Strawberries', 'Free-range eggs', 'Paneer', 'Atta'];

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchInner />
    </Suspense>
  );
}

function SearchInner() {
  const searchParams = useSearchParams();
  const coords = useSelector((s) => s.location.coords);
  const [q, setQ]           = useState(() => searchParams.get('q') || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cats, setCats]       = useState([]);
  const { availableSlugs, loaded } = useAvailability();
  const inputRef = useRef(null);

  // Only categories vendors have available nearby (full list until availability
  // resolves, so it isn't empty on first paint).
  const visibleCats = loaded
    ? cats.filter((c) => availableSlugs.has(String(c.slug).toLowerCase()))
    : cats;

  // Fetch the real category list (same source as the rail/home/browse).
  useEffect(() => {
    let cancelled = false;
    getCategories().then((list) => { if (!cancelled) setCats(list); });
    return () => { cancelled = true; };
  }, []);

  // Reliable focus after client-side navigation
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Pre-fill from URL param when navigating with ?q=
  useEffect(() => {
    const param = searchParams.get('q') || '';
    setQ(param);
  }, [searchParams]);

  // Debounced search against /api/products?search= — location-aware like the
  // app, so results only include products from vendors online near the user.
  useEffect(() => {
    const term = q.trim();
    if (!term) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      const list = await getProducts(
        coords ? { search: term, lat: coords.lat, lng: coords.lng } : { search: term },
      );
      setResults(list);
      setLoading(false);
    }, 250);
    return () => { clearTimeout(t); setLoading(false); };
  }, [q, coords]);

  return (
    <Shell>
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <div className="bg-white border border-line rounded-[18px] flex items-center gap-3 px-5 h-[64px] mb-6 focus-within:border-primary focus-within:shadow-[0_0_0_4px_var(--color-tint)] transition-all">
          <Search size={20} className="text-ink-3 shrink-0" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 'alphonso mango', 'paneer', 'atta'…"
            className="flex-1 outline-none bg-transparent text-[16px]"
          />
          {q && (
            <button onClick={() => setQ('')} className="w-8 h-8 grid place-items-center text-ink-3 hover:text-ink">
              <X size={18} />
            </button>
          )}
        </div>

        {!q ? (
          <>
            {visibleCats.length > 0 && (
              <div className="mb-9">
                <h3 className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-3">Shop by category</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                  {visibleCats.map((c) => {
                    const asset = categoryAsset(c.slug);
                    return (
                      <Link key={c.slug} href={`/browse?category=${c.slug}`} className="rounded-2xl border border-line p-3 flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform" style={{ backgroundColor: asset.bg }}>
                        <img src={categoryIcon(c)} alt="" loading="lazy" className="w-12 h-12 object-contain" />
                        <span className="text-[12px] font-bold capitalize text-center leading-tight">{c.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-6 mb-10">
              <Pills title="Recent searches" items={RECENT} onPick={setQ} />
              <Pills title="Trending"        items={TRENDING} onPick={setQ} />
            </div>
          </>
        ) : loading ? (
          <p className="text-[13.5px] text-ink-3 mb-4">Searching…</p>
        ) : results.length > 0 ? (
          <>
            <p className="text-[13.5px] text-ink-3 mb-4">{results.length} result{results.length > 1 ? 's' : ''} for &ldquo;{q}&rdquo;</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {results.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </>
        ) : (
          <div className="bg-white border border-line rounded-[24px] p-12 text-center">
            <h2 className="font-serif font-semibold text-[22px]">No results for &ldquo;{q}&rdquo;</h2>
            <p className="text-ink-3 mt-1.5">Try a different name or browse <Link href="/browse" className="text-primary font-bold">all categories →</Link></p>
          </div>
        )}
      </main>
    </Shell>
  );
}

function Pills({ title, items, onPick }) {
  return (
    <div>
      <h3 className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-3">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((i) => (
          <button key={i} onClick={() => onPick(i)} className="h-9 px-4 rounded-full border border-line bg-white text-[13px] font-semibold hover:bg-tint hover:border-tint-2 hover:text-primary">
            {i}
          </button>
        ))}
      </div>
    </div>
  );
}
