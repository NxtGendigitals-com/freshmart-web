'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, ShoppingCart } from 'lucide-react';
import { productImageFor } from '@/lib/categoryAssets';

// Same options as the mobile app's weight picker.
export const WEIGHT_OPTIONS = [
  { label: '250 g', multiplier: 0.25 },
  { label: '500 g', multiplier: 0.50 },
  { label: '1 kg',  multiplier: 1.00 },
  { label: '2 kg',  multiplier: 2.00 },
  { label: '5 kg',  multiplier: 5.00 },
  { label: '10 kg', multiplier: 10.0 },
];
export const DEFAULT_WEIGHT = WEIGHT_OPTIONS[2]; // 1 kg

/**
 * Bottom-sheet weight picker — the web port of the mobile app's "+" modal.
 * `product` needs at least { name, price, unit, coverImage, category }.
 * Calls `onAdd(weight)` with the chosen { label, multiplier }.
 */
export default function WeightSheet({ product, existing, onClose, onAdd }) {
  const [sel, setSel] = useState(existing ?? DEFAULT_WEIGHT);

  useEffect(() => {
    setSel(existing ?? DEFAULT_WEIGHT);
  }, [product, existing]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Render through a portal to <body> so the overlay escapes the product card's
  // `hover:-translate-y-1` transform — a transformed ancestor would otherwise
  // re-anchor our `position: fixed` to the card, making the sheet flicker
  // between a small card-anchored box and the real centered popup. The sheet
  // only ever opens on a client click, so `document` is always available here.
  if (!product || typeof document === 'undefined') return null;

  const price = product.price ?? product.sellingPrice ?? 0;
  const unit = product.unit || 'kg';
  const img = productImageFor(product);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />
      {/* Sheet */}
      <div className="relative w-full sm:max-w-[440px] bg-white rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 pb-7 shadow-2xl animate-[slideUp_.2s_ease-out]">
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-line mx-auto mb-4" />

        {/* Product row */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-14 h-14 rounded-2xl overflow-hidden grid place-items-center shrink-0" style={{ backgroundColor: img.bg }}>
            {img.isReal
              ? <img src={img.src} alt={product.name} loading="lazy" className="w-full h-full object-cover" />
              : <img src={img.src} alt="" loading="lazy" className="w-3/5 h-auto object-contain" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-[15px] leading-snug line-clamp-2">{product.name}</p>
            <p className="text-[12.5px] text-ink-3 mt-0.5">₹{price}/{unit}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 grid place-items-center text-ink-3 hover:text-ink shrink-0"><X size={20} /></button>
        </div>

        <p className="text-[11.5px] font-extrabold tracking-widest uppercase text-ink-3 mb-3">Choose quantity</p>

        {/* Weight grid */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          {WEIGHT_OPTIONS.map((opt) => {
            const active = opt.label === sel.label;
            const optPrice = Math.round(price * opt.multiplier);
            return (
              <button
                key={opt.label}
                onClick={() => setSel(opt)}
                className={`relative rounded-[14px] border-[1.5px] py-2.5 flex flex-col items-center transition-all ${active ? 'border-primary bg-tint' : 'border-line bg-white hover:border-ink-4'}`}
              >
                {active && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary grid place-items-center"><Check size={9} color="#fff" strokeWidth={3} /></span>
                )}
                <span className={`font-bold text-[14px] ${active ? 'text-primary' : 'text-ink'}`}>{opt.label}</span>
                <span className={`text-[12px] ${active ? 'text-primary' : 'text-ink-3'}`}>₹{optPrice}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => { onAdd(sel); onClose(); }}
          className="btn-shadow w-full h-[52px] rounded-[14px] bg-primary text-white! font-extrabold text-[15px] inline-flex items-center justify-center gap-2.5"
        >
          <ShoppingCart size={18} strokeWidth={2} />
          Add {sel.label} · ₹{Math.round(price * sel.multiplier)}
        </button>
      </div>
    </div>,
    document.body,
  );
}
