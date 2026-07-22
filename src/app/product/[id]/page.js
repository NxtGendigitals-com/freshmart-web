'use client';

import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import {
  ArrowRight, BadgeCheck, Calendar, Check, ChevronRight, Heart, Leaf,
  Minus, Package, Plus, RotateCcw, Share2, ShieldCheck, ShoppingCart, Star, Truck, Zap,
} from 'lucide-react';
import TopBar from '@/components/TopBar';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import SmartImage from '@/components/SmartImage';
import { getProduct, getProducts, getSimilarProducts } from '@/lib/products';
import { categoryAsset } from '@/lib/categoryAssets';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { addItem, selectCartItems } from '@/redux/slices/cartSlice';
import { toggle, isWishlisted } from '@/redux/slices/wishlistSlice';

const WEIGHTS = [
  { label: '250 g', mult: 0.25 },
  { label: '500 g', mult: 0.50 },
  { label: '1 kg',  mult: 1.00 },
  { label: '2 kg',  mult: 2.00 },
  { label: '5 kg',  mult: 5.00 },
  { label: '10 kg', mult: 10.0 },
];

const CATEGORY_THEME = {
  fruits:     { bg: 'from-[#FFF1D6] to-[#FCE0A8]', accent: '#C77A0F', shadow: '199,122,15' },
  vegetables: { bg: 'from-[#E8F5E9] to-[#B7DEB9]', accent: '#2E7D32', shadow: '46,125,50' },
  dairy:      { bg: 'from-[#FFFAF0] to-[#FCEACB]', accent: '#F57F17', shadow: '245,127,23' },
  bakery:     { bg: 'from-[#F8EAD6] to-[#EAD6B7]', accent: '#5D4037', shadow: '93,64,55' },
  spices:     { bg: 'from-[#FFEBE6] to-[#FCD0C5]', accent: '#BF360C', shadow: '191,54,12' },
  staples:    { bg: 'from-[#F3F1E7] to-[#E5E0CD]', accent: '#5D4037', shadow: '93,64,55' },
  beverages:  { bg: 'from-[#E5F0FA] to-[#C9DFF1]', accent: '#1565C0', shadow: '21,101,192' },
  snacks:     { bg: 'from-[#F0E5F5] to-[#DCC8E8]', accent: '#6A1B9A', shadow: '106,27,154' },
  other:      { bg: 'from-cream to-cream-2',        accent: '#0F3D13', shadow: '15,61,19' },
};

export default function ProductPage({ params }) {
  const { id } = use(params);
  const dispatch = useAppDispatch();
  const fav = useAppSelector(isWishlisted(id));
  const coords = useAppSelector((s) => s.location.coords);
  const cartItems = useAppSelector(selectCartItems);
  const inCart = cartItems.find((i) => i.productId === id);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [thumb, setThumb] = useState(0);
  const [weight, setWeight] = useState(WEIGHTS[2]); // default 1 kg
  const [qty, setQty] = useState(inCart?.qty || 1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProduct(id).then((p) => { if (!cancelled) { setProduct(p); setLoading(false); } });
    return () => { cancelled = true; };
  }, [id]);

  // Related products — mirrors the mobile app's `/products/:id/similar?lat&lng`
  // call. We pass the delivery coords so results honour vendor serviceability,
  // then fall back to a category listing if the backend returns nothing.
  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    const loc = coords ? { lat: coords.lat, lng: coords.lng } : {};
    getSimilarProducts(id, loc).then((similar) => {
      if (cancelled) return;
      const list = similar.filter((p) => p.id !== id);
      if (list.length) { setRelated(list.slice(0, 5)); return; }
      // Fallback: no backend "similar" results → same-category listing.
      if (!product.category) return;
      getProducts({ category: product.category, ...loc }).then((cat) => {
        if (!cancelled) setRelated(cat.filter((p) => p.id !== id).slice(0, 5));
      });
    });
    return () => { cancelled = true; };
  }, [product, id, coords]);

  if (loading && !product) return <Shell><Loading /></Shell>;
  if (!product) return <Shell><NotFound /></Shell>;

  const theme = CATEGORY_THEME[product.category] || CATEGORY_THEME.other;
  const images = product.images?.length ? product.images : (product.coverImage ? [product.coverImage] : []);
  const hasImages = images.length > 0;
  const savings = product.oldPrice ? product.oldPrice - product.price : 0;
  const discountPct = product.oldPrice ? Math.round((savings / product.oldPrice) * 100) : 0;
  const unitPrice = Math.round(product.price * weight.mult);
  const totalPrice = unitPrice * qty;
  const totalMrp = product.oldPrice ? Math.round(product.oldPrice * weight.mult * qty) : null;

  function add() {
    dispatch(addItem({
      productId: product.id, name: product.name,
      coverImage: product.coverImage, category: product.category,
      price: unitPrice, qty, weight: weight.label,
    }));
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <>
      <TopBar message="Sourced this morning · Ships from your nearest dark store" />
      <NavBar />

      {/* Breadcrumb */}
      <nav className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 pt-4 sm:pt-5 flex items-center gap-2 text-[12.5px] text-ink-3 overflow-x-auto no-scrollbar">
        <Link href="/" className="hover:text-primary shrink-0">Home</Link>
        <ChevronRight size={12} className="text-ink-4 shrink-0" />
        <Link href={`/browse?category=${product.category}`} className="hover:text-primary capitalize shrink-0">{product.category}</Link>
        <ChevronRight size={12} className="text-ink-4 shrink-0" />
        <span className="text-ink font-semibold truncate">{product.name}</span>
      </nav>

      <main className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-6 sm:py-8">
        {/* ============ TOP — gallery + summary ============ */}
        <section className="grid lg:grid-cols-[1.1fr_1fr] gap-6 lg:gap-12 mb-10 sm:mb-14 [&>*]:min-w-0">

          {/* ░░ GALLERY — thumbs left (vertical desktop, horizontal mobile), main right ░░ */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
            {/* Thumbs — vertical rail on the LEFT (desktop), horizontal swipe on mobile */}
            <div className="flex sm:flex-col gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar sm:overflow-visible shrink-0">
              {(() => {
                const slots = hasImages
                  ? images.slice(0, 3).concat(Array(Math.max(0, 3 - Math.min(images.length, 3))).fill(null))
                  : [null, null, null];
                return slots.map((src, i) => {
                  const isReal = !!src;
                  return (
                    <button
                      key={i}
                      onClick={() => isReal && setThumb(i)}
                      disabled={!isReal}
                      className={`relative shrink-0 w-16 h-16 sm:w-[80px] sm:h-[80px] rounded-xl overflow-hidden border-[1.5px] transition-all grid place-items-center ${isReal && thumb === i ? 'border-primary shadow-[0_0_0_3px_var(--color-tint)]' : 'border-line'}`}
                      style={{ backgroundColor: isReal ? '#F5F6F2' : categoryAsset(product.category).bg }}
                    >
                      {isReal
                        ? <SmartImage src={src} alt="" sizes="80px" className="object-cover" />
                        : <img src={categoryAsset(product.category).icon} alt="" loading="lazy" className="w-3/5 h-auto object-contain opacity-70" />}
                    </button>
                  );
                });
              })()}
            </div>

            {/* Main image */}
            <div className={`flex-1 aspect-square rounded-[24px] sm:rounded-[28px] relative overflow-hidden grid place-items-center bg-gradient-to-br ${theme.bg}`}>
              <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'repeating-linear-gradient(45deg,transparent 0 22px,rgba(255,255,255,.35) 22px 23px)' }} />

              {/* Floating top-left badges */}
              <div className="absolute top-4 left-4 sm:top-5 sm:left-5 flex flex-col gap-1.5 z-[3] max-w-[60%]">
                {discountPct > 0 && (
                  <span className="text-[10.5px] sm:text-[11px] font-extrabold tracking-wide bg-accent text-white px-2 py-1 rounded-md inline-flex items-center gap-1 w-fit shadow-md">
                    <Zap size={11} strokeWidth={2.6} /> {discountPct}% OFF
                  </span>
                )}
                {(product.badges || []).slice(0, 2).map((b, i) => (
                  <span key={i} className="text-[10.5px] sm:text-[11px] font-extrabold bg-white/95 text-primary px-2 py-1 rounded-md w-fit backdrop-blur-sm shadow-sm">
                    {b.label || b}
                  </span>
                ))}
                {(!product.badges || !product.badges.length) && (
                  <span className="text-[10.5px] sm:text-[11px] font-extrabold bg-white/95 text-primary px-2 py-1 rounded-md inline-flex items-center gap-1 w-fit shadow-sm">
                    <BadgeCheck size={11} strokeWidth={2.4} /> FSSAI Certified
                  </span>
                )}
              </div>

              {/* Floating actions */}
              <div className="absolute top-4 right-4 sm:top-5 sm:right-5 flex flex-col gap-2 z-[3]">
                <button onClick={() => dispatch(toggle(product.id))} aria-label="Wishlist" className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white grid place-items-center shadow-md hover:scale-110 transition-transform">
                  <Heart size={18} className={fav ? 'fill-accent text-accent' : 'text-ink-2'} strokeWidth={2} />
                </button>
                <button onClick={() => navigator.share?.({ title: product.name, url: window.location.href }).catch(() => {})} aria-label="Share" className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white grid place-items-center shadow-md hover:scale-110 transition-transform">
                  <Share2 size={17} className="text-ink-2" strokeWidth={2} />
                </button>
              </div>

              {hasImages ? (
                <SmartImage src={images[thumb] || images[0]} alt={product.name} priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              ) : (
                <img
                  src={categoryAsset(product.category).icon}
                  alt={product.category || ''}
                  loading="lazy"
                  className="relative z-[1] w-[55%] h-auto object-contain"
                  style={{ filter: `drop-shadow(0 28px 50px rgba(${theme.shadow},0.4))` }}
                />
              )}

              {/* Bottom rating + thumb counter */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex justify-between items-center z-[3]">
                <span className="bg-ink/85 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full inline-flex items-center gap-1.5">
                  <Star size={11} className="fill-accent-warm text-accent-warm" /> {product.rating} · 2,184 reviews
                </span>
                {hasImages && images.length > 1 && (
                  <span className="bg-ink/85 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full">
                    {thumb + 1} / {images.length}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ░░ INFO COLUMN (sticky on desktop) ░░ */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            {/* Category + name */}
            <div className="flex items-center justify-between gap-3 mb-3">
              <Link href={`/browse?category=${product.category}`} className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest uppercase text-primary hover:underline">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" /> {product.category}
              </Link>
              <span className="inline-flex items-center gap-1 text-[11px] text-ink-3 font-semibold">
                <Calendar size={11} />
                {!product.season || product.season === 'all' ? 'All year' : product.season}
              </span>
            </div>

            <h1 className="font-serif font-medium text-[28px] sm:text-[40px] lg:text-[44px] leading-[1.05] tracking-[-0.02em]">{product.name}</h1>
            {product.nameHi && product.nameHi !== product.name && (
              <p className="font-serif italic text-[18px] sm:text-[20px] text-ink-3 mt-1">{product.nameHi}</p>
            )}
            <p className="text-[13.5px] sm:text-[14.5px] text-ink-3 mt-3 leading-[1.55]">
              {product.meta || `Sold by ${product.unit || 'unit'}`}
            </p>

            {/* Price + stock pill */}
            <div className="mt-5 sm:mt-6 flex items-end justify-between gap-4">
              <div>
                <div className="text-[10.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-1">Total · {weight.label}{qty > 1 ? ` × ${qty}` : ''}</div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-serif font-bold text-[36px] sm:text-[44px] tracking-tight leading-none text-ink">₹{totalPrice}</span>
                  {totalMrp && totalMrp > totalPrice && (
                    <span className="text-[15px] sm:text-[16px] text-ink-3 line-through">₹{totalMrp}</span>
                  )}
                  {discountPct > 0 && (
                    <span className="text-[10.5px] font-extrabold text-accent bg-[#FFEBE6] border border-[#FCD0C5] px-2 py-1 rounded-md">{discountPct}% OFF</span>
                  )}
                </div>
                <div className="text-[12px] text-ink-3 mt-2">₹{product.price} per {product.unit || 'unit'} · inclusive of all taxes</div>
              </div>
              <span className="inline-flex items-center gap-1.5 bg-tint text-primary border border-tint-2 px-2.5 py-1.5 rounded-md text-[11px] font-extrabold shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" /> In stock
              </span>
            </div>

            <hr className="my-5 sm:my-6 border-line" />

            {/* Weight chips */}
            <div>
              <div className="flex items-baseline justify-between mb-2.5">
                <div className="text-[10.5px] font-extrabold tracking-widest uppercase text-ink-3">Choose pack</div>
                <button onClick={() => setQty(1)} className="text-[11px] font-bold text-primary hover:underline">Reset</button>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
                {WEIGHTS.map((opt) => {
                  const active = opt.label === weight.label;
                  const p = Math.round(product.price * opt.mult);
                  return (
                    <button
                      key={opt.label}
                      onClick={() => setWeight(opt)}
                      className={`shrink-0 min-w-[88px] rounded-[14px] p-3 text-center transition-all border-[1.5px] ${active ? 'border-primary bg-tint shadow-[0_0_0_3px_var(--color-tint)]' : 'border-line bg-white hover:border-ink-4'}`}
                    >
                      <div className={`font-extrabold text-[13.5px] ${active ? 'text-primary-d' : 'text-ink'}`}>{opt.label}</div>
                      <div className={`text-[11.5px] mt-0.5 ${active ? 'text-primary font-bold' : 'text-ink-3'}`}>₹{p}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to cart */}
            <div className="mt-5 flex gap-2.5 sm:gap-3 items-stretch">
              <div className="flex items-center bg-white border-[1.5px] border-line rounded-[14px] h-[54px] sm:h-[58px] px-1.5 shrink-0">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 sm:w-10 h-9 sm:h-10 rounded-lg grid place-items-center text-ink-2 hover:bg-line-2"><Minus size={16} /></button>
                <span className="px-3 sm:px-3.5 font-serif font-extrabold text-[17px] sm:text-[18px] min-w-[28px] text-center">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="w-9 sm:w-10 h-9 sm:h-10 rounded-lg grid place-items-center text-ink-2 hover:bg-line-2"><Plus size={16} /></button>
              </div>
              <button
                onClick={add}
                className={`flex-1 min-w-0 h-[54px] sm:h-[58px] rounded-[14px] font-extrabold text-[13.5px] sm:text-[14.5px] tracking-wide flex items-center justify-center gap-2 whitespace-nowrap transition-all ${added ? 'bg-primary-d text-white!' : 'bg-primary text-white! hover:bg-primary-l'}`}
                style={{ boxShadow: 'inset 0 -3px 0 var(--color-primary-d)' }}
              >
                {added ? <><Check size={18} strokeWidth={2.8} /> Added</> : <><ShoppingCart size={16} strokeWidth={2.4} /> Add to cart · ₹{totalPrice}</>}
              </button>
            </div>
            <Link href="/checkout" className="mt-2.5 sm:mt-3 h-[50px] sm:h-[54px] rounded-[14px] border-[1.5px] border-line bg-white font-extrabold text-[13.5px] sm:text-[14px] flex items-center justify-center gap-2 hover:border-ink-2">
              Buy now <ArrowRight size={15} strokeWidth={2.4} />
            </Link>

            {/* Delivery + trust strip */}
            <div className="mt-5 bg-white border border-line rounded-[16px] divide-y divide-line overflow-hidden">
              <div className="p-3.5 px-4 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-tint text-primary grid place-items-center shrink-0"><Truck size={18} strokeWidth={2.2} /></span>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-extrabold leading-tight">Delivering in <span className="text-primary">9 minutes</span></div>
                  <div className="text-[11.5px] text-ink-3 mt-0.5 truncate">Free over ₹199 · 10-min express zone</div>
                </div>
                <Link href="/select-location" className="text-[11.5px] font-bold text-primary shrink-0">Change</Link>
              </div>
              <div className="grid grid-cols-3 divide-x divide-line">
                {[
                  { ic: Zap,        t: '10-min' },
                  { ic: RotateCcw,  t: 'Replace' },
                  { ic: ShieldCheck,t: 'FSSAI' },
                ].map(({ ic: Ic, t }) => (
                  <div key={t} className="p-3 flex flex-col items-center gap-1.5 text-center">
                    <Ic size={16} className="text-primary" />
                    <span className="text-[11px] font-bold">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ DETAILS — compact icon grid ============ */}
        <section className="mb-10 sm:mb-14">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <span className="text-[10.5px] font-extrabold tracking-widest uppercase text-primary inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-[1.5px] before:bg-primary">Details</span>
              <h2 className="font-serif font-semibold text-[22px] sm:text-[26px] tracking-tight mt-1.5">At a glance</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {[
              { ic: Package,    k: 'Category', v: product.category[0].toUpperCase() + product.category.slice(1) },
              { ic: Star,       k: 'Sold by',  v: product.unit ? `Per ${product.unit}` : '—' },
              { ic: BadgeCheck, k: 'Pack',     v: product.meta || '—' },
              { ic: Calendar,   k: 'Season',   v: !product.season || product.season === 'all' ? 'All year' : product.season[0].toUpperCase() + product.season.slice(1) },
              { ic: Leaf,       k: 'Source',   v: 'Local farms · ≤60 km' },
              { ic: Check,      k: 'Quality',  v: 'Grade A · Hand-picked' },
              { ic: RotateCcw,  k: 'Storage',  v: 'Refrigerate after delivery' },
              { ic: ShieldCheck,k: 'Certified', v: 'FSSAI 10020043000123' },
            ].map(({ ic: Ic, k, v }) => (
              <div key={k} className="bg-white border border-line rounded-2xl p-3.5 sm:p-4 flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-tint text-primary grid place-items-center shrink-0">
                  <Ic size={16} strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] sm:text-[10.5px] font-extrabold tracking-widest uppercase text-ink-3 leading-none">{k}</div>
                  <div className="text-[13px] sm:text-[13.5px] font-bold text-ink mt-1 leading-snug break-words">{v}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============ TRUST BANNER ============ */}
        <section className="bg-primary-d bg-hero-gradient text-white rounded-[24px] p-6 sm:p-10 mb-10 sm:mb-14 relative overflow-hidden">
          <div className="absolute -top-12 -right-10 w-60 h-60 rounded-full bg-accent-warm/15 blur-3xl" />
          <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              { ic: Truck,      h: '10-min delivery', s: 'Free over ₹199' },
              { ic: Leaf,       h: 'Day-fresh',       s: 'Picked this morning' },
              { ic: RotateCcw,  h: '100% replacement', s: 'No-questions returns' },
              { ic: BadgeCheck, h: 'FSSAI certified', s: 'Lic. 10020043000123' },
            ].map(({ ic: Ic, h, s }) => (
              <div key={h} className="flex items-start gap-3">
                <span className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 grid place-items-center shrink-0 text-accent-warm"><Ic size={20} strokeWidth={2} /></span>
                <div>
                  <div className="font-bold text-[14px] sm:text-[15px] leading-tight">{h}</div>
                  <div className="text-[11.5px] sm:text-[12px] opacity-75 mt-1">{s}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============ RELATED ============ */}
        {related.length > 0 && (
          <section className="mb-10 sm:mb-14">
            <div className="flex items-end justify-between mb-5 sm:mb-6 gap-4">
              <div className="min-w-0">
                <span className="text-[10.5px] font-extrabold tracking-widest uppercase text-primary inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-[1.5px] before:bg-primary">More like this</span>
                <h2 className="font-serif font-semibold text-[24px] sm:text-[32px] tracking-tight mt-2">You might also like</h2>
              </div>
              <Link href={`/browse?category=${product.category}`} className="shrink-0 text-[12px] sm:text-[13px] font-bold text-primary inline-flex items-center gap-1.5 border-b-2 border-primary/30 pb-1 hover:border-primary">
                See all <ArrowRight size={13} strokeWidth={2.4} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* ============ STICKY MOBILE ADD-TO-CART BAR ============ */}
      <div className="lg:hidden fixed left-3 right-3 bottom-[88px] z-30 bg-white border border-line rounded-[18px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.25)] p-2.5 flex items-center gap-2.5 backdrop-blur-md">
        <div className="flex-1 min-w-0 pl-2">
          <div className="text-[10px] font-extrabold tracking-widest uppercase text-ink-3 leading-none">{weight.label}{qty > 1 ? ` × ${qty}` : ''}</div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif font-bold text-[20px] tracking-tight leading-tight">₹{totalPrice}</span>
            {totalMrp && totalMrp > totalPrice && <span className="text-[12px] text-ink-3 line-through">₹{totalMrp}</span>}
          </div>
        </div>
        <button onClick={add} className={`h-11 px-4 rounded-[12px] font-extrabold text-[13px] inline-flex items-center gap-1.5 ${added ? 'bg-primary-d text-white!' : 'bg-primary text-white!'}`} style={{ boxShadow: 'inset 0 -2px 0 var(--color-primary-d)' }}>
          {added ? <><Check size={14} strokeWidth={2.6} /> Added</> : <><Plus size={14} strokeWidth={2.6} /> Add</>}
        </button>
        <Link href="/checkout" className="h-11 px-3.5 rounded-[12px] bg-accent-warm text-primary-d font-extrabold text-[12.5px] inline-flex items-center gap-1">
          Buy <ArrowRight size={13} strokeWidth={2.8} />
        </Link>
      </div>
    </>
  );
}

function Shell({ children }) {
  return (
    <>
      <TopBar />
      <NavBar />
      {children}
      <Footer />
    </>
  );
}
function Loading() {
  return <main className="w-full px-4 py-16 sm:py-20 text-center text-ink-3 text-[14px]">Loading product…</main>;
}
function NotFound() {
  return (
    <main className="max-w-[640px] mx-auto px-4 py-20 text-center">
      <h1 className="font-serif font-semibold text-[32px] sm:text-[36px] tracking-tight">Product not found</h1>
      <p className="text-ink-3 mt-2">It may have been delisted or you arrived from a stale link.</p>
      <Link href="/browse" className="mt-6 inline-flex items-center gap-2 h-[48px] px-6 rounded-[12px] bg-primary text-white! font-extrabold btn-shadow">Browse products <ArrowRight size={15} /></Link>
    </main>
  );
}
