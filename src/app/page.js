import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronRight, Heart, Leaf,
  Quote, RefreshCw, Search, ShieldCheck, Sparkles, Star, Sun, Truck,
} from 'lucide-react';
import TopBar from '@/components/TopBar';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import HeroBannerCarousel from '@/components/HeroBannerCarousel';
import { getHeroBanners, getDealOfDayBanner, getCategories, getProducts } from '@/lib/products';
import { categoryAsset, categoryIcon } from '@/lib/categoryAssets';

// Render on every request so newly activated/deactivated banners, prices and
// products show up immediately (not frozen at build / served from a static cache).
export const dynamic = 'force-dynamic';

/* ─── Section header — small eyebrow + serif title ────────────────────── */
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

// Categories are fetched server-side from `/api/products/categories` inside HomePage().

/* ─── HOME ────────────────────────────────────────────────────────────── */
export default async function HomePage() {
  // Fetch products, categories, banners and the deal-of-the-day from the
  // gateway in parallel. All have graceful fallbacks for offline mode.
  const [harvest, vegBest, fruitBest, categories, heroBanners, dealBanner] = await Promise.all([
    getProducts({ category: 'vegetables', limit: 8 }),
    getProducts({ category: 'vegetables', limit: 6 }),
    getProducts({ category: 'fruits',     limit: 6 }),
    getCategories(),
    getHeroBanners(),
    getDealOfDayBanner(),
  ]);
  const HARVEST     = harvest;
  const BESTSELLERS = [...vegBest, ...fruitBest].slice(0, 10);
  const CATEGORIES = categories.slice(0, 8);

  return (
    <>
      <TopBar />
      <NavBar />

      {/* ============ HERO ============ */}
      <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 pt-4 sm:pt-5 pb-6 sm:pb-8 bg-bg">
        <div className="relative grid lg:grid-cols-[1.25fr_1fr] gap-4 sm:gap-5">
          {/* LEFT — copy + search */}
          <div className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-primary-d bg-hero-gradient text-white min-h-[420px] lg:h-[calc(100vh-180px)] lg:min-h-[480px] lg:max-h-[620px] flex flex-col">
            <div className="absolute top-6 right-6 w-44 h-44 rounded-full bg-accent-warm/15 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-primary-l/20 blur-3xl" />

            <div className="relative z-10 flex-1 flex flex-col justify-center p-6 sm:p-12">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-[10px] sm:text-[10.5px] font-bold tracking-widest uppercase backdrop-blur-sm w-fit">
                <Sun size={11} className="text-accent-warm" /> This morning's harvest · 5:32 AM
              </span>
              <h1 className="font-serif font-medium text-[34px] sm:text-[60px] xl:text-[72px] leading-[1] sm:leading-[0.98] tracking-[-0.03em] mt-3 sm:mt-4">
                Groceries,<br />
                <em className="italic text-accent-warm font-medium">10 minutes</em> away.
              </h1>
              <p className="text-[13.5px] sm:text-[16px] leading-[1.55] opacity-90 max-w-[460px] mt-3 sm:mt-4">
                Hand-picked produce from 12 nearby farms — never a day older than today.
              </p>

              {/* Search bar — front and center */}
              <form action="/search" className="mt-7 flex items-center bg-white text-ink rounded-[14px] h-[58px] p-1.5 max-w-[520px] shadow-[0_18px_50px_-12px_rgba(0,0,0,0.4)]">
                <Search size={18} className="text-ink-3 ml-3 shrink-0" />
                <input name="q" placeholder="Search for ‘alphonso mango’, ‘paneer’…" className="flex-1 px-3 outline-none bg-transparent text-[14.5px] min-w-0" />
                <button type="submit" className="h-full px-5 rounded-[10px] bg-accent-warm text-primary-d font-extrabold text-[13px] inline-flex items-center gap-1.5 hover:brightness-105 transition-all">
                  Search <ArrowRight size={13} strokeWidth={2.6} />
                </button>
              </form>

              <div className="flex flex-wrap gap-2 mt-4">
                {[['vegetables','🥬 Vegetables'],['fruits','🍎 Fruits'],['dairy','🥛 Dairy'],['bakery','🍞 Bakery']].map(([slug, label]) => (
                  <Link key={slug} href={`/browse?category=${slug}`} className="h-9 px-3.5 rounded-full bg-white/15 border border-white/25 text-[12px] font-semibold text-white hover:bg-white/25 hover:border-white/40 transition-colors inline-flex items-center justify-center leading-none">
                    {label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Bottom trust strip — inside hero */}
            <div className="relative z-10 border-t border-white/15 px-6 sm:px-12 py-3 sm:py-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
              {[
                { ic: Truck,       v: '10 min', l: 'Avg delivery' },
                { ic: Leaf,        v: '12',     l: 'Local farms' },
                { ic: Star,        v: '4.9★',   l: '42k reviews' },
                { ic: BadgeCheck,  v: 'FSSAI',  l: 'Certified' },
              ].map(({ ic: Ic, v, l }) => (
                <div key={l} className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-white/10 border border-white/15 grid place-items-center shrink-0 text-accent-warm"><Ic size={13} /></span>
                  <div className="leading-tight">
                    <div className="font-bold text-[13px] text-white">{v}</div>
                    <div className="text-[10.5px] opacity-70 tracking-wide uppercase font-semibold">{l}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — hero banner carousel */}
          <div className="relative rounded-[24px] sm:rounded-[28px] overflow-hidden min-h-[260px] sm:min-h-[320px] lg:h-[calc(100vh-180px)] lg:min-h-[480px] lg:max-h-[620px]">
            <HeroBannerCarousel banners={heroBanners} />
          </div>
        </div>
      </section>

      {/* ============ CATEGORIES — equal grid, scannable ============ */}
      <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14">
        <SectionHead
          eyebrow="Shop by aisle"
          title={<>Pick a <em className="italic text-primary">category</em></>}
          sub="Real produce, real pantry — no filler. Curated by people who actually cook."
          link={{ href: '/browse', label: 'All categories' }}
        />
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {CATEGORIES.map((c) => {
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

      {/* ============ TODAY'S PICKS ============ */}
      <section className="w-full py-10 sm:py-14 bg-white border-y border-line">
        <div className="px-4 sm:px-6 lg:px-12 xl:px-16">
          <SectionHead
            eyebrow="Today's harvest"
            title={<>Picked this <em className="italic text-primary">morning</em></>}
            sub="Off the field a few hours ago — limited stock, won't last till tomorrow."
            link={{ href: '/browse', label: 'See all' }}
          />
        </div>
        {/* Edge-to-edge horizontal carousel — matches app rail */}
        <div className="-mx-0 overflow-x-auto no-scrollbar">
          <div className="flex gap-4 px-4 sm:px-6 lg:px-12 xl:px-16 pb-2">
            {HARVEST.map((p) => (
              <div key={p.id} className="shrink-0 w-[200px] sm:w-[220px]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS — clean 3-step ============ */}
      <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14 bg-bg">
        <SectionHead
          eyebrow="How it works"
          title={<>Farm to fridge, <em className="italic text-primary">same morning</em></>}
          sub="From the field to your door in three simple steps."
        />
        <div className="grid md:grid-cols-3 gap-4 sm:gap-5 relative">
          {[
            { n: '01', t: '05:00', em: '🌅', h: 'Picked at dawn',  p: 'Farm partners harvest the night\'s pick into crates while it\'s still cool.' },
            { n: '02', t: '08:30', em: '🚚', h: 'Cold-chain ride', p: 'Refrigerated vans deliver to your nearest dark store before breakfast.' },
            { n: '03', t: '10:00', em: '🛵', h: '10-min handoff',  p: 'A local rider brings it from store to door in under 10 minutes.' },
          ].map((s, i) => (
            <article key={s.n} className="relative bg-white border border-line rounded-[24px] p-7 hover:border-primary hover:-translate-y-1 transition-all group">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-12 h-12 rounded-2xl bg-tint text-primary grid place-items-center text-[24px] group-hover:rotate-6 transition-transform">{s.em}</span>
                <div>
                  <div className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-ink-4">Step {s.n}</div>
                  <div className="font-serif font-medium text-[22px] tracking-tight text-primary leading-none mt-1">{s.t}</div>
                </div>
              </div>
              <h3 className="font-bold text-[18px] tracking-tight">{s.h}</h3>
              <p className="text-[13.5px] text-ink-3 leading-[1.6] mt-2">{s.p}</p>
              {i < 2 && (
                <ChevronRight size={20} className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2 text-ink-4 bg-bg w-6 h-6 rounded-full" />
              )}
            </article>
          ))}
        </div>
      </section>

      {/* ============ DEAL OF THE DAY BANNER ============ */}
      {dealBanner && (
        <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14 bg-white border-y border-line">
          <div className="relative overflow-hidden rounded-[28px]">
            {dealBanner.linkUrl ? (
              <Link href={dealBanner.linkUrl} className="block">
                <img
                  src={dealBanner.imageUrl}
                  alt={dealBanner.title || 'Deal of the Day'}
                  loading="lazy"
                  className="w-full object-cover rounded-[28px]"
                  style={{ maxHeight: 500 }}
                />
              </Link>
            ) : (
              <img
                src={dealBanner.imageUrl}
                alt={dealBanner.title || 'Deal of the Day'}
                loading="lazy"
                className="w-full object-cover rounded-[28px]"
                style={{ maxHeight: 500 }}
              />
            )}
          </div>
        </section>
      )}

      {/* ============ BESTSELLERS ============ */}
      <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14 bg-bg">
        <SectionHead
          eyebrow="Bestsellers"
          title={<>Loved by the <em className="italic text-primary">neighbourhood</em></>}
          sub="What 42k+ households are reordering this week."
          link={{ href: '/browse', label: 'See all' }}
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {BESTSELLERS.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* ============ TRUST GRID — why us ============ */}
      <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14 bg-white border-y border-line">
        <SectionHead
          eyebrow="Why FreshMart"
          title={<>The only three things that <em className="italic text-primary">matter</em></>}
          sub="Speed, freshness, trust — and we keep score so you don't have to."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { ic: Truck,       h: '10-minute delivery', p: 'Live tracking from dark store to your door.',         tone: { bg: 'bg-tint',        bd: 'border-tint-2',     ic: 'bg-primary text-white!' } },
            { ic: Leaf,        h: 'Day-fresh produce',  p: 'Picked this morning from 12 farms within 60 km.',    tone: { bg: 'bg-[#FFF1E5]',   bd: 'border-[#FCE0C5]',  ic: 'bg-[#B8530E] text-white' } },
            { ic: RefreshCw,   h: 'Replacement, no Qs', p: '100% replacement on quality issues raised in 1 hr.', tone: { bg: 'bg-[#E5F0FA]',   bd: 'border-[#C9DFF1]',  ic: 'bg-[#1565C0] text-white' } },
            { ic: ShieldCheck, h: 'FSSAI certified',    p: 'Secure UPI · refunds in 5 days · 24/7 support.',     tone: { bg: 'bg-[#FFEBE6]',   bd: 'border-[#FCD0C5]',  ic: 'bg-accent text-white' } },
          ].map(({ ic: Ic, h, p, tone }) => (
            <div key={h} className={`rounded-[24px] p-6 border ${tone.bd} ${tone.bg} hover:-translate-y-1 transition-transform`}>
              <span className={`w-14 h-14 rounded-2xl ${tone.ic} grid place-items-center mb-5`}><Ic size={24} strokeWidth={2.2} /></span>
              <h3 className="font-bold text-[17px] leading-tight tracking-tight">{h}</h3>
              <p className="text-[13px] text-ink-2 leading-[1.6] mt-2.5">{p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ REVIEWS — proof, simple ============ */}
      <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-14 bg-bg">
        <div className="grid lg:grid-cols-[1fr_1.6fr] gap-10 lg:gap-14 items-start">
          <div className="lg:sticky lg:top-32">
            <span className="text-[10.5px] font-extrabold tracking-[0.18em] uppercase text-primary inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-px before:bg-current mb-3">
              Reviews
            </span>
            <h2 className="font-serif font-medium text-[34px] sm:text-[44px] leading-[1.05] tracking-tight">
              42,184 honest <em className="italic text-primary">reviews</em>.
            </h2>
            <div className="flex items-center gap-3 mt-5">
              <span className="font-serif font-bold text-[44px] tracking-tight leading-none">4.9</span>
              <div>
                <div className="text-accent-warm text-[16px] tracking-[2px]">★★★★★</div>
                <div className="text-[12px] text-ink-3 mt-0.5">across 42,184 ratings</div>
              </div>
            </div>
            <Link href="#" className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-primary border-b-2 border-primary/30 hover:border-primary pb-1">
              Read all reviews <ArrowRight size={13} strokeWidth={2.4} />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { i: 'PS', n: 'Priya · Indiranagar', s: 5, t: 'Tastes like grandma\'s farm',          b: 'Honestly the closest thing to having my own tree. Aroma is unreal — saffron and honey.', tag: 'Authentic' },
              { i: 'RV', n: 'Rohit · HSR Layout',  s: 5, t: 'Ordered three boxes in a week',       b: 'Bought one to test, came back next day for two more. Naturally ripened, no spoilage.', tag: 'Reorder fav' },
              { i: 'NK', n: 'Nisha · Jayanagar',   s: 5, t: 'Cold-chain really shows',             b: 'Strawberries arrived looking like they were just plucked. Stayed fresh for days.',     tag: 'Day-fresh' },
              { i: 'VR', n: 'Vikram · BTM',        s: 5, t: 'Live tracking is a game changer',     b: 'Watched the rider come down the road from my window. 8 minutes flat.',                 tag: 'Fast delivery' },
            ].map((r) => (
              <article key={r.n} className="bg-white border border-line rounded-[20px] p-6 hover:border-primary/30 transition-colors">
                <Quote size={20} className="text-accent-warm/70 mb-2" />
                <h4 className="font-serif font-medium text-[18px] leading-snug tracking-tight">"{r.t}"</h4>
                <p className="text-[13.5px] text-ink-3 leading-[1.6] mt-2.5">{r.b}</p>
                <div className="flex items-center gap-3 mt-5 pt-4 border-t border-line">
                  <span className="w-10 h-10 rounded-full bg-tint text-primary grid place-items-center font-serif font-extrabold text-[14px]">{r.i}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[13px] truncate">{r.n}</div>
                    <div className="text-accent-warm text-[11px] tracking-[2px]">{'★'.repeat(r.s)}</div>
                  </div>
                  <span className="text-[9.5px] font-extrabold tracking-wide uppercase bg-tint text-primary px-2 py-1 rounded">{r.tag}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ APP CTA ============ */}
      <section className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-10 sm:py-16 bg-bg">
        <div className="relative rounded-[32px] bg-primary-d bg-hero-gradient text-white overflow-hidden">
          {/* Ambient glows */}
          <div className="absolute -top-20 -right-20 w-[480px] h-[480px] rounded-full bg-accent-warm/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-20 w-[420px] h-[420px] rounded-full bg-primary-l/30 blur-3xl pointer-events-none" />
          {/* Decorative grid pattern */}
          <div className="absolute inset-0 opacity-[0.08] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.4) 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />

          <div className="relative grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-6 items-center p-10 sm:p-16">
            {/* LEFT — copy + downloads + stats */}
            <div className="relative">
              <span className="text-[10.5px] font-extrabold tracking-[0.22em] uppercase text-accent-warm inline-flex items-center gap-2.5">
                <span className="w-7 h-px bg-accent-warm" />
                FreshMart for iOS &amp; Android
              </span>
              <h2 className="font-serif font-medium text-[40px] sm:text-[60px] xl:text-[68px] leading-[1] tracking-[-0.03em] mt-4">
                Carry the market<br /><em className="italic text-accent-warm">in your pocket</em>.
              </h2>
              <p className="text-[15px] sm:text-[17px] opacity-90 leading-[1.6] mt-5 max-w-[480px]">
                One-tap reorder. Push alerts when favourites come back. Live rider tracking. The same 10-minute delivery — without a tab open.
              </p>

              {/* Feature chips */}
              <div className="flex flex-wrap gap-2 mt-6">
                {[
                  ['⚡', 'One-tap reorder'],
                  ['🔔', 'Stock alerts'],
                  ['📍', 'Live tracking'],
                  ['💳', 'Saved payment'],
                ].map(([em, t]) => (
                  <span key={t} className="h-9 px-3.5 rounded-full bg-white/8 border border-white/15 text-[12.5px] font-semibold inline-flex items-center gap-2 backdrop-blur-sm">
                    <span className="text-[13px]">{em}</span> {t}
                  </span>
                ))}
              </div>

              {/* Download badges + QR */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <div className="flex flex-wrap gap-3">
                  <a className="h-[60px] px-5 rounded-[14px] bg-black text-white inline-flex items-center gap-3 border border-white/20 hover:border-accent-warm/40 hover:-translate-y-0.5 transition-all cursor-pointer">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M17.05 20.28c-.98.95-2.05.86-3.08.39-1.09-.5-2.08-.51-3.23 0-1.39.6-2.12.49-3.01-.36C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    <div className="text-left leading-tight">
                      <div className="text-[9.5px] opacity-70 font-semibold uppercase tracking-wider">Download on the</div>
                      <div className="font-bold text-[16px] -mt-0.5">App Store</div>
                    </div>
                  </a>
                  <a className="h-[60px] px-5 rounded-[14px] bg-black text-white inline-flex items-center gap-3 border border-white/20 hover:border-accent-warm/40 hover:-translate-y-0.5 transition-all cursor-pointer">
                    <svg width="24" height="24" viewBox="0 0 512 512" aria-hidden>
                      <path fill="#34A853" d="M325.3 234.3 104.6 13l280.8 161.2-60.1 60.1z" />
                      <path fill="#FBBC04" d="M386.5 256.1 467 209.7c19.4-11.6 19.4-43.8 0-55.5l-81.5-46.4-66.4 66.4 67.4 81.9z" />
                      <path fill="#EA4335" d="M104.6 499 325.3 277.7l-60.1-60.1L104.6 499z" />
                      <path fill="#4285F4" d="M84 22.7c-6.4 4.4-10.1 12-10.1 22V467.4c0 10 3.7 17.6 10.1 22l245.3-241.8L84 22.7z" />
                    </svg>
                    <div className="text-left leading-tight">
                      <div className="text-[9.5px] opacity-70 font-semibold uppercase tracking-wider">Get it on</div>
                      <div className="font-bold text-[16px] -mt-0.5">Google Play</div>
                    </div>
                  </a>
                </div>

                {/* QR — scan to install */}
                <div className="hidden xl:flex items-center gap-3 pl-4 ml-2 border-l border-white/15">
                  <div className="w-[60px] h-[60px] rounded-[10px] bg-white p-1.5 shrink-0">
                    <div className="w-full h-full rounded-md relative overflow-hidden" style={{ backgroundImage: 'conic-gradient(from 0deg at 50% 50%, #0E1411 25%, transparent 25% 50%, #0E1411 50% 75%, transparent 75%)', backgroundSize: '8px 8px' }}>
                      <div className="absolute inset-[18%] bg-white grid place-items-center rounded">
                        <span className="text-[20px]">📱</span>
                      </div>
                    </div>
                  </div>
                  <div className="leading-tight">
                    <div className="text-[10px] tracking-widest uppercase font-extrabold text-accent-warm">Scan</div>
                    <div className="text-[12.5px] font-bold">to install</div>
                  </div>
                </div>
              </div>

              {/* Trust strip */}
              <div className="mt-8 pt-7 border-t border-white/15 grid grid-cols-3 gap-4 max-w-[520px]">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-accent-warm text-[11px] tracking-wide">★★★★★</span>
                  </div>
                  <div className="font-serif font-medium text-[22px] tracking-tight mt-1 leading-none">4.8<span className="text-accent-warm">·</span>4.7</div>
                  <div className="text-[10.5px] opacity-70 tracking-widest uppercase font-bold mt-1.5">iOS &amp; Android</div>
                </div>
                <div>
                  <div className="font-serif font-medium text-[22px] tracking-tight leading-none mt-[18px]">280<span className="text-accent-warm">k</span></div>
                  <div className="text-[10.5px] opacity-70 tracking-widest uppercase font-bold mt-1.5">Active users</div>
                </div>
                <div>
                  <div className="font-serif font-medium text-[22px] tracking-tight leading-none mt-[18px]">2 MB</div>
                  <div className="text-[10.5px] opacity-70 tracking-widest uppercase font-bold mt-1.5">App size</div>
                </div>
              </div>
            </div>

            {/* RIGHT — phone mock with floating cards */}
            <div className="relative hidden md:block min-h-[560px]">
              {/* Floating notification card (top-left) */}
              <div className="absolute top-2 left-2 z-20 bg-white text-ink rounded-2xl p-3 pr-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.4)] flex items-center gap-3 rotate-[-3deg] max-w-[230px]">
                <span className="w-10 h-10 rounded-xl bg-tint text-primary grid place-items-center shrink-0"><Truck size={18} /></span>
                <div className="leading-tight min-w-0">
                  <div className="text-[10px] tracking-widest uppercase font-extrabold text-primary">Rider en route</div>
                  <div className="text-[12.5px] font-bold mt-0.5 truncate">Anil · 7 min away</div>
                </div>
              </div>

              {/* Floating rating sticker (top-right) */}
              <div className="absolute top-12 right-4 z-20 bg-accent-warm text-primary-d rounded-2xl px-4 py-3 shadow-[0_18px_40px_-12px_rgba(242,169,59,0.5)] rotate-[5deg]">
                <div className="flex items-center gap-1.5">
                  <Star size={14} className="fill-primary-d" strokeWidth={0} />
                  <span className="font-serif font-bold text-[20px] leading-none">4.8</span>
                </div>
                <div className="text-[10px] font-extrabold tracking-widest uppercase mt-1 opacity-80">App rating</div>
              </div>

              {/* Phone */}
              <div className="absolute left-1/2 -translate-x-1/2 top-0 z-10">
                <div className="w-[260px] aspect-[9/19.5] rounded-[44px] bg-ink p-3 shadow-[0_50px_120px_-20px_rgba(0,0,0,0.65)] relative">
                  {/* Side button */}
                  <div className="absolute -right-0.5 top-24 w-1 h-12 bg-ink-2 rounded-r" />
                  <div className="absolute -left-0.5 top-20 w-1 h-8 bg-ink-2 rounded-l" />
                  <div className="absolute -left-0.5 top-32 w-1 h-12 bg-ink-2 rounded-l" />

                  <div className="w-full h-full rounded-[34px] bg-bg overflow-hidden relative">
                    {/* Notch */}
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 bg-ink rounded-full z-10" />
                    {/* Status bar */}
                    <div className="flex items-center justify-between text-[10px] font-extrabold text-ink pt-2.5 px-5">
                      <span>9:41</span>
                      <span className="flex items-center gap-1">●●● <span className="ml-1">▮▮▮</span></span>
                    </div>

                    <div className="p-3.5 pt-3">
                      {/* App top — location */}
                      <div className="flex items-center gap-2 mb-2.5">
                        <span className="w-7 h-7 rounded-lg bg-accent-warm text-primary-d grid place-items-center font-serif font-extrabold text-[12px]">F</span>
                        <div className="leading-tight flex-1 min-w-0">
                          <div className="text-[8px] tracking-widest uppercase font-bold text-ink-3">Deliver to</div>
                          <div className="text-[10.5px] font-bold truncate">Sector 18 · 10 MIN</div>
                        </div>
                        <span className="w-7 h-7 rounded-lg bg-tint text-primary grid place-items-center"><Heart size={12} /></span>
                      </div>

                      {/* Hero card inside app */}
                      <div className="rounded-2xl bg-hero-gradient p-3 text-white relative overflow-hidden">
                        <div className="absolute -right-3 -bottom-3 text-[80px] leading-none rotate-12">🥭</div>
                        <div className="relative">
                          <div className="text-[8px] tracking-widest uppercase opacity-80 font-bold">This morning</div>
                          <div className="font-serif font-medium text-[16px] tracking-tight leading-[1.1] mt-1">Picked at dawn</div>
                          <div className="text-[9px] opacity-85 mt-1">12 farms · 5:32 AM</div>
                        </div>
                      </div>

                      {/* Product grid */}
                      <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                        {[
                          ['🥭', 'from-[#FFF1D6] to-[#FCE0A8]', '₹449', '35%'],
                          ['🍓', 'from-[#FFE5EC] to-[#FFC2D2]', '₹120', null],
                          ['🥬', 'from-[#E8F5E9] to-[#C8E6C9]', '₹45',  'NEW'],
                          ['🥛', 'from-[#FFFAF0] to-[#FCEACB]', '₹68',  null],
                        ].map(([e, g, p, t]) => (
                          <div key={e} className={`aspect-square rounded-xl bg-gradient-to-br ${g} grid place-items-center text-[34px] relative overflow-hidden`}>
                            <span className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.15)]">{e}</span>
                            {t && (
                              <span className="absolute top-1 left-1 text-[7.5px] font-extrabold tracking-wide px-1 py-0.5 rounded bg-accent text-white">
                                {t}
                              </span>
                            )}
                            <span className="absolute bottom-1 right-1 font-serif font-bold text-[9px] bg-white px-1.5 py-0.5 rounded">{p}</span>
                          </div>
                        ))}
                      </div>

                      {/* Bottom tab bar peek */}
                      <div className="absolute bottom-2 left-3 right-3 h-11 rounded-2xl bg-ink flex items-center justify-around px-3">
                        {['🏠', '🔍', '🛒', '👤'].map((e, i) => (
                          <span key={i} className={`text-[14px] ${i === 0 ? 'opacity-100' : 'opacity-40'}`}>{e}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating order success card (bottom-left) */}
              <div className="absolute bottom-4 left-0 z-20 bg-white text-ink rounded-2xl p-3 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.4)] rotate-[-4deg] max-w-[210px]">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-primary text-white! grid place-items-center"><Check size={16} strokeWidth={3} /></span>
                  <div className="leading-tight min-w-0">
                    <div className="text-[10px] tracking-widest uppercase font-extrabold text-primary">Delivered</div>
                    <div className="text-[12px] font-bold mt-0.5">Order #OD-2401</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-2 pt-2 border-t border-line text-[10.5px] text-ink-3">
                  <Sparkles size={11} className="text-accent-warm" />
                  <span className="font-semibold">in 8 min · saved ₹120</span>
                </div>
              </div>

              {/* Floating "new feature" sticker (bottom-right) */}
              <div className="absolute bottom-12 right-2 z-20 bg-accent text-white rounded-full px-3 py-2 shadow-[0_14px_30px_-8px_rgba(215,55,43,0.6)] rotate-[6deg] flex items-center gap-1.5">
                <Sparkles size={12} strokeWidth={2.6} />
                <span className="font-bold text-[11px] tracking-wide">New: subscriptions</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
