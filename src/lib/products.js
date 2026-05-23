import { api } from './api';

// Minimal demo catalog used as a fallback when the backend is offline. Mirrors
// the shape `normalizeProduct` returns. No images — surfaces show their
// "no image" placeholder until the gateway provides real `coverImage` URLs.
const FALLBACK_PRODUCTS = [
  { id: 'demo-1',  name: 'Country tomatoes',            category: 'vegetables', unit: 'kg',  meta: '500 g',        price:  38, oldPrice:  48, rating: '4.6' },
  { id: 'demo-2',  name: 'Baby spinach',                category: 'vegetables', unit: 'kg',  meta: '200 g pack',   price:  45,                rating: '4.9' },
  { id: 'demo-3',  name: 'Broccoli florets',            category: 'vegetables', unit: 'kg',  meta: '300 g',        price:  64, oldPrice:  80, rating: '4.5' },
  { id: 'demo-4',  name: 'Alphonso mango, Ratnagiri',   category: 'fruits',     unit: 'kg',  meta: '1 box · 12 pcs', price: 449, oldPrice: 699, rating: '4.8' },
  { id: 'demo-5',  name: 'Strawberries, Mahabaleshwar', category: 'fruits',     unit: 'kg',  meta: '250 g punnet', price: 120, oldPrice: 160, rating: '4.7' },
  { id: 'demo-6',  name: 'Farm milk, full cream',       category: 'dairy',      unit: 'L',   meta: '1 L',          price:  68,                rating: '4.9' },
  { id: 'demo-7',  name: 'Salted butter, white',        category: 'dairy',      unit: 'kg',  meta: '200 g block',  price: 110, oldPrice: 125, rating: '4.8' },
  { id: 'demo-8',  name: 'Brown eggs, free-range',      category: 'dairy',      unit: 'pcs', meta: '10 pcs',       price:  95, oldPrice: 110, rating: '4.8' },
  { id: 'demo-9',  name: 'Sourdough loaf',              category: 'bakery',     unit: 'pc',  meta: '500 g',        price: 185,                rating: '4.7' },
  { id: 'demo-10', name: 'Red chilli powder',           category: 'spices',     unit: 'kg',  meta: '200 g jar',    price: 140,                rating: '4.6' },
].map((p) => ({ ...p, coverImage: null, images: [], badges: [], description: '', season: 'all', sellingPrice: p.price, _id: p.id }));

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

/** Fetch product list from the gateway. Falls back to demo data when offline. */
export async function getProducts({ category, search, lang, limit } = {}) {
  const cat = category ? String(category).toLowerCase() : undefined;
  const qs = new URLSearchParams();
  if (cat)    qs.set('category', cat);
  if (search) qs.set('search', search);
  if (lang)   qs.set('lang', lang);
  if (limit)  qs.set('limit', String(limit));
  try {
    const data = await api.get(`/api/products${qs.toString() ? `?${qs}` : ''}`);
    const list = Array.isArray(data) ? data : data?.products || data?.items || [];
    if (!list.length) throw new Error('empty');
    return list.map(normalizeProduct).filter(Boolean);
  } catch {
    let list = FALLBACK_PRODUCTS;
    if (cat)    list = list.filter((p) => p.category === cat);
    if (search) list = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
    return list;
  }
}

export async function getProduct(id) {
  try {
    const data = await api.get(`/api/products/${id}`);
    return normalizeProduct(data);
  } catch {
    return FALLBACK_PRODUCTS.find((p) => p.id === id) || null;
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
