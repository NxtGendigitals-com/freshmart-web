import { api } from './api';

/** Normalize a backend product into the shape ProductCard expects. */
export function normalizeProduct(p) {
  if (!p) return null;
  const id = p._id || p.id;
  const oldPrice = p.listedPrice && p.listedPrice > p.sellingPrice ? p.listedPrice : p.oldPrice;
  return {
    id,
    _id: id,
    name: p.name,
    nameHi: p.nameHi,
    category: p.category || 'other',
    unit: p.unit || 'kg',
    meta: p.meta || (p.unit ? `per ${p.unit}` : ''),
    price: p.sellingPrice ?? p.price ?? 0,
    sellingPrice: p.sellingPrice ?? p.price ?? 0,
    listedPrice: p.listedPrice,
    oldPrice,
    rating: p.rating || '4.7',
    description: p.description,
    season: p.availableSeason || p.season || 'all',
    coverImage: p.coverImage || null,
    images: Array.isArray(p.images) ? p.images : [],
    badges: p.badges || [],
  };
}

/**
 * Build the `/api/products` query string. Mirrors the mobile app: when `lat`/
 * `lng` are supplied the gateway filters to products from online vendors that
 * serve the user's location. No coords → the full catalog (used server-side
 * where the client's location isn't available).
 */
function buildProductsQuery({ category, search, lang, limit, lat, lng } = {}) {
  const qs = new URLSearchParams();
  const cat = category ? String(category).toLowerCase() : undefined;
  if (cat)              qs.set('category', cat);
  if (search)           qs.set('search', search);
  if (lang)             qs.set('lang', lang);
  if (limit)            qs.set('limit', String(limit));
  if (lat != null && lng != null) { qs.set('lat', String(lat)); qs.set('lng', String(lng)); }
  return qs;
}

/**
 * Fetch the product list from the gateway. Returns the (possibly empty) list —
 * no demo/placeholder data, so an empty result honestly reflects "no products
 * available" (e.g. no vendor online nearby). On a network error returns `[]`.
 */
export async function getProducts(opts = {}) {
  const qs = buildProductsQuery(opts);
  try {
    const data = await api.get(`/api/products${qs.toString() ? `?${qs}` : ''}`);
    const list = Array.isArray(data) ? data : data?.products || data?.items || [];
    return list.map(normalizeProduct).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Like `getProducts` but distinguishes a real (possibly empty) response from a
 * network failure. `ok: false` means the request failed — callers (e.g. cart
 * cleanup) must NOT treat that as "nothing available". Used by the client-side
 * AvailabilityProvider so a transient outage never wipes the cart or flashes
 * the empty state.
 */
export async function fetchAvailableProducts(opts = {}) {
  const qs = buildProductsQuery(opts);
  try {
    const data = await api.get(`/api/products${qs.toString() ? `?${qs}` : ''}`);
    const list = Array.isArray(data) ? data : data?.products || data?.items || [];
    return { ok: true, products: list.map(normalizeProduct).filter(Boolean) };
  } catch {
    return { ok: false, products: [] };
  }
}

export async function getProduct(id) {
  try {
    const data = await api.get(`/api/products/${id}`);
    return normalizeProduct(data);
  } catch {
    return null;
  }
}

/**
 * Fetch backend-ranked "similar" products for a given product. Mirrors the
 * mobile app's `GET /products/:id/similar?lat&lng` call on the detail screen:
 * when coords are supplied the gateway restricts results to products from
 * online vendors serving the user's location. Returns `[]` on any error.
 */
export async function getSimilarProducts(id, { lat, lng } = {}) {
  if (!id) return [];
  const qs = new URLSearchParams();
  if (lat != null && lng != null) { qs.set('lat', String(lat)); qs.set('lng', String(lng)); }
  try {
    const data = await api.get(`/api/products/${id}/similar${qs.toString() ? `?${qs}` : ''}`);
    const list = Array.isArray(data) ? data : data?.products || data?.items || [];
    return list.map(normalizeProduct).filter(Boolean);
  } catch {
    return [];
  }
}

// Backend enum: 'fruits' | 'vegetables' | 'spices' | 'dairy' | 'bakery' | 'other'
const FALLBACK_CATEGORIES = [
  { slug: 'vegetables', name: 'Vegetables' },
  { slug: 'fruits',     name: 'Fruits' },
  { slug: 'dairy',      name: 'Dairy & Eggs' },
  { slug: 'bakery',     name: 'Bakery' },
  { slug: 'spices',     name: 'Spices' },
  { slug: 'other',      name: 'Other' },
];

export async function getCategories(lang) {
  try {
    const data = await api.get(`/api/products/categories${lang ? `?lang=${lang}` : ''}`);
    const list = Array.isArray(data) ? data : data?.categories || [];
    if (!list.length) throw new Error('empty');
    // Trust the backend shape: `{ slug, name, icon }`. Icons only come from backend.
    return list.map((c) => ({
      slug:  String(c.slug || c._id || '').toLowerCase(),
      name:  c.name || c.slug,
      icon:  c.icon || null,
      count: c.count ?? null,
    }));
  } catch {
    // Backend offline or empty — still show the category names so navigation works.
    // Icons remain `null`; surfaces will show their "no image" placeholder.
    return FALLBACK_CATEGORIES.map((c) => ({ ...c, icon: null, count: null }));
  }
}

/** Fetch all active hero banners (type=hero). */
export async function getHeroBanners() {
  try {
    const list = await api.get('/api/banners?type=hero');
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}

/** @deprecated use getHeroBanners */
export async function getHeroBanner() {
  const list = await getHeroBanners();
  return list[0] ?? null;
}

/** Fetch the single active deal-of-the-day banner (type=deal_of_day). */
export async function getDealOfDayBanner() {
  try {
    const list = await api.get('/api/banners?type=deal_of_day');
    return Array.isArray(list) && list.length ? list[0] : null;
  } catch { return null; }
}

export async function getBanners()   { try { return await api.get('/api/banners')      ?? []; } catch { return []; } }
export async function getDealOfDay() { try { return await api.get('/api/deal-of-day') ?? null; } catch { return null; } }
