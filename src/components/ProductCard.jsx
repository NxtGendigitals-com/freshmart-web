'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Heart, Plus, Star, Timer } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { addItem, removeItem, selectCartItems } from '@/redux/slices/cartSlice';
import { toggle, isWishlisted } from '@/redux/slices/wishlistSlice';
import { selectLang } from '@/redux/slices/languageSlice';
import { productImageFor } from '@/lib/categoryAssets';
import SmartImage from '@/components/SmartImage';
import WeightSheet from '@/components/WeightSheet';

const BADGE_STYLES = {
  green: 'bg-primary text-white!',
  red:   'bg-accent text-white',
  warm:  'bg-[#FFF1E5] text-[#B8530E]',
  cream: 'bg-white/95 text-ink',
};

export default function ProductCard({ product }) {
  const { id, name, meta, price, oldPrice, rating, badges = [], time = '10 min' } = product;
  const dispatch = useAppDispatch();
  const lang = useAppSelector(selectLang);
  // Show the Hindi name when the user prefers Hindi and one is available.
  const displayName = lang === 'hi' && product.nameHi ? product.nameHi : name;
  const fav = useAppSelector(isWishlisted(id));
  const cartItems = useAppSelector(selectCartItems);
  const inCart = cartItems.find((i) => i.productId === id);
  const discount = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const [sheetOpen, setSheetOpen] = useState(false);

  function addWithWeight(weight) {
    dispatch(addItem({
      productId: id, name, price, unit: product.unit,
      coverImage: product.coverImage, category: product.category, weight,
    }));
  }
  const img = productImageFor(product);
  const [imgErr, setImgErr] = useState(false);
  const hasImage = img.isReal && !imgErr;

  return (
    <article className="group relative bg-white border border-line rounded-[20px] p-3.5 flex flex-col transition-all duration-200 hover:border-[#cdd2cf] hover:-translate-y-1 hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.12)]">
      <Link href={`/product/${id}`} className="block">
        <div className="aspect-square rounded-2xl relative overflow-hidden grid place-items-center" style={{ backgroundColor: img.bg }}>
          {hasImage ? (
            <SmartImage
              src={img.src}
              alt={name || ''}
              sizes="(max-width: 640px) 50vw, 220px"
              onError={() => setImgErr(true)}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <>
              <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'repeating-linear-gradient(45deg,transparent 0 18px,rgba(255,255,255,.3) 18px 19px)' }} />
              <img
                src={img.src}
                alt={product.category || ''}
                loading="lazy"
                className="relative z-[1] w-[55%] h-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.10)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
              />
            </>
          )}

          {/* Badges (top-left) */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-[2] max-w-[70%]">
            {discount > 0 && (
              <span className="text-[10px] font-extrabold tracking-wide px-1.5 py-0.5 rounded-md bg-accent text-white">
                -{discount}%
              </span>
            )}
            {badges.map((b, i) => (
              <span key={i} className={`text-[10px] font-extrabold tracking-wide px-1.5 py-0.5 rounded-md backdrop-blur-sm ${BADGE_STYLES[b.tone] || BADGE_STYLES.green}`}>
                {b.label}
              </span>
            ))}
          </div>

          {/* Time chip (bottom-left) */}
          <span className="absolute bottom-2.5 left-2.5 bg-ink/85 backdrop-blur-sm text-white text-[10.5px] font-bold tracking-wide px-2 py-1 rounded-md inline-flex items-center gap-1 z-[2]">
            <Timer size={10} strokeWidth={2.4} /> {time}
          </span>

          {/* Rating chip (bottom-right) */}
          {rating && (
            <span className="absolute bottom-2.5 right-2.5 bg-white/95 backdrop-blur-sm text-ink text-[10.5px] font-bold px-2 py-1 rounded-md inline-flex items-center gap-1 z-[2]">
              <Star size={10} className="fill-accent-warm text-accent-warm" /> {rating}
            </span>
          )}
        </div>
      </Link>

      {/* Wishlist heart (top-right, outside image) */}
      <button
        onClick={(e) => { e.preventDefault(); dispatch(toggle(id)); }}
        className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/95 border border-line grid place-items-center hover:text-accent z-[3] hover:scale-110 transition-transform"
        aria-label="Wishlist"
      >
        <Heart size={15} className={fav ? 'fill-accent text-accent' : 'text-ink-3'} strokeWidth={2} />
      </button>

      <Link href={`/product/${id}`} className="block px-1 mt-3">
        <h4 className="text-[14.5px] font-bold leading-snug tracking-tight line-clamp-2 min-h-[40px]">{displayName}</h4>
        <div className="text-[11.5px] text-ink-3 mt-1 font-medium">{meta}</div>
      </Link>

      <div className="flex items-center justify-between mt-3 px-1">
        <div className="flex flex-col leading-tight">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif font-bold text-[19px] tracking-tight">₹{price}</span>
            {oldPrice && <span className="text-[12px] text-ink-3 line-through">₹{oldPrice}</span>}
          </div>
        </div>

        {inCart ? (
          <button
            onClick={() => setSheetOpen(true)}
            className="h-9 px-3 rounded-[10px] bg-primary text-white! font-extrabold text-[12.5px] tracking-wide inline-flex items-center gap-1.5"
            style={{ boxShadow: 'inset 0 -2px 0 var(--color-primary-d)' }}
          >
            <Check size={13} strokeWidth={3} /> {inCart.weight?.label ?? 'In cart'}
          </button>
        ) : (
          <button
            onClick={() => setSheetOpen(true)}
            className="h-9 px-4 rounded-[10px] bg-tint text-primary border border-tint-2 font-extrabold text-[12.5px] tracking-wide inline-flex items-center gap-1.5 hover:bg-primary hover:text-white hover:border-primary transition-colors"
          >
            <Plus size={14} strokeWidth={3} /> Add
          </button>
        )}
      </div>

      {sheetOpen && (
        <WeightSheet
          product={{ name: displayName, price, unit: product.unit, coverImage: product.coverImage, category: product.category }}
          existing={inCart?.weight}
          onClose={() => setSheetOpen(false)}
          onAdd={addWithWeight}
        />
      )}
    </article>
  );
}
