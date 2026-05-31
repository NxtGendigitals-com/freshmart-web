'use client';

import NextImage from 'next/image';

/**
 * Thin wrapper over `next/image` for app photos (products, banners, galleries).
 *
 * Why use it instead of a raw <img>:
 *  - Remote images are routed through the Next.js optimizer, which serves WebP
 *    at the right size and attaches a long `Cache-Control` header. The browser
 *    caches the result, so an image that has loaded once is never refetched
 *    while scrolling — even if the backend sends no cache headers.
 *  - Lazy by default (native viewport lazy-loading). Pass `priority` for the
 *    LCP image so it loads eagerly.
 *
 * Defaults to `fill` because most call sites render into a sized, `relative`
 * box with `object-cover`. Pass `fill={false}` + `width`/`height` for an
 * intrinsically-sized image instead.
 */
export default function SmartImage({
  fill = true,
  sizes,
  className,
  alt = '',
  width,
  height,
  ...rest
}) {
  if (fill) {
    return (
      <NextImage
        fill
        // Without `sizes`, next/image assumes 100vw and downloads an oversized
        // image. Default to full-width; callers pass a tighter hint when known.
        sizes={sizes || '100vw'}
        className={className}
        alt={alt}
        {...rest}
      />
    );
  }

  return (
    <NextImage
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      alt={alt}
      {...rest}
    />
  );
}
