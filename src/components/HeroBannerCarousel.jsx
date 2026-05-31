'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import SmartImage from '@/components/SmartImage';

const INTERVAL = 4500; // ms between auto-advances

export default function HeroBannerCarousel({ banners = [] }) {
  const [idx, setIdx]       = useState(0);
  const [paused, setPaused] = useState(false);

  const prev = useCallback(() => setIdx((i) => (i - 1 + banners.length) % banners.length), [banners.length]);
  const next = useCallback(() => setIdx((i) => (i + 1) % banners.length),                  [banners.length]);

  // Auto-advance
  useEffect(() => {
    if (paused || banners.length <= 1) return;
    const t = setInterval(next, INTERVAL);
    return () => clearInterval(t);
  }, [next, paused, banners.length]);

  if (!banners.length) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-ink-3 bg-cream border border-cream-2">
        <Flame size={32} className="opacity-30" />
        <span className="text-[13px] font-medium opacity-50">No hero banner set</span>
      </div>
    );
  }

  const banner = banners[idx];

  const img = (
    <SmartImage
      src={banner.imageUrl}
      alt={banner.title || 'Hero Banner'}
      sizes="(max-width: 1024px) 100vw, 66vw"
      priority
      className="object-cover"
      key={banner._id}
    />
  );

  return (
    <div
      style={{ position: 'absolute', inset: 0 }}
      className="overflow-hidden group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Banner image */}
      {banner.linkUrl ? (
        <Link href={banner.linkUrl} style={{ position: 'absolute', inset: 0, display: 'block' }}>{img}</Link>
      ) : img}

      {/* Arrows — only when multiple banners */}
      {banners.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/40 text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Previous banner"
          >
            <ChevronLeft size={18} strokeWidth={2.5} />
          </button>
          <button
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/40 text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Next banner"
          >
            <ChevronRight size={18} strokeWidth={2.5} />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`rounded-full transition-all ${i === idx ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/80'}`}
                aria-label={`Banner ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
