// Universal category asset map — uses the exact same PNG icons as the mobile
// app (`Freshmart-app/assets/CategoryIcons/*.png`), now bundled under
// `public/category-icons/`.
//
// Backend product images (when present) always win for products.
// Backend category icon URL (when present) always wins for category surfaces.
// Otherwise we fall back to the local PNG matching the slug.

const ASSETS = {
  vegetables: { icon: '/category-icons/vegetables.png', bg: '#E8F5E9', accent: '#2E7D32' },
  fruits:     { icon: '/category-icons/fruits.png',     bg: '#FFF3E0', accent: '#E65100' },
  dairy:      { icon: '/category-icons/dairy.png',      bg: '#FFFAF0', accent: '#F57F17' },
  bakery:     { icon: '/category-icons/bakery.png',     bg: '#F8EAD6', accent: '#5D4037' },
  spices:     { icon: '/category-icons/spices.png',     bg: '#FFEBE6', accent: '#BF360C' },
  other:      { icon: '/category-icons/other.png',      bg: '#F0E5F5', accent: '#6A1B9A' },
};

// Slugs the backend doesn't ship as enum values fall through to the closest
// match (same approach the mobile app uses).
const ALIASES = {
  herbs:     'vegetables',
  staples:   'other',
  beverages: 'other',
  snacks:    'other',
  household: 'other',
  pantry:    'other',
  'meat-fish': 'other',
};

/** Return `{ icon, bg, accent }` for a category slug. */
export function categoryAsset(slug) {
  if (!slug) return ASSETS.other;
  const s = String(slug).toLowerCase();
  return ASSETS[s] || ASSETS[ALIASES[s]] || ASSETS.other;
}

/**
 * Resolve the best image for a product:
 *  - `isReal: true` → real backend photo (cover or first image)
 *  - `isReal: false` → fall back to the category PNG, same as the mobile app
 */
export function productImageFor(product) {
  if (!product) return { src: ASSETS.other.icon, isReal: false, ...ASSETS.other };
  const real = product.coverImage || (Array.isArray(product.images) ? product.images[0] : null);
  if (real) return { src: real, isReal: true, ...categoryAsset(product.category) };
  const a = categoryAsset(product.category);
  return { src: a.icon, isReal: false, ...a };
}

/**
 * Resolve the icon URL for a category record from the backend.
 * Prefers backend `icon`, falls back to the local PNG.
 */
export function categoryIcon(category) {
  if (!category) return ASSETS.other.icon;
  const backend = typeof category === 'object' ? category.icon : null;
  if (backend) return backend;
  const slug = typeof category === 'string' ? category : category.slug;
  return categoryAsset(slug).icon;
}
