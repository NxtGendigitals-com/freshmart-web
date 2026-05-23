// Lightweight placeholder catalog. Mirrors the shape returned by /api/products
// in the backend so the UI is wired correctly once the real endpoint lands.

export const CATEGORY_TILES = [
  { slug: 'vegetables', em: '🥬', name: 'Vegetables',     count: 142, bg: 'bg-[#E8F5E9]', bd: 'border-[#C8E6C9]' },
  { slug: 'fruits',     em: '🍎', name: 'Fruits',         count:  86, bg: 'bg-[#FFF3E0]', bd: 'border-[#FFE0B2]' },
  { slug: 'dairy',      em: '🥛', name: 'Dairy & Eggs',   count:  54, bg: 'bg-[#FFFAF0]', bd: 'border-[#FCEACB]' },
  { slug: 'bakery',     em: '🍞', name: 'Bakery',         count:  38, bg: 'bg-[#F8EAD6]', bd: 'border-[#EAD6B7]' },
  { slug: 'spices',     em: '🌶️', name: 'Spices',         count: 120, bg: 'bg-[#FFEBE6]', bd: 'border-[#FCD0C5]' },
  { slug: 'staples',    em: '🍚', name: 'Staples',        count:  96, bg: 'bg-[#F3F1E7]', bd: 'border-[#E5E0CD]' },
  { slug: 'beverages',  em: '🧃', name: 'Beverages',      count:  62, bg: 'bg-[#E5F0FA]', bd: 'border-[#C9DFF1]' },
  { slug: 'snacks',     em: '🍪', name: 'Snacks',         count: 110, bg: 'bg-[#F0E5F5]', bd: 'border-[#DCC8E8]' },
];

export const CATEGORY_THEME = {
  vegetables: { bg: '#E8F5E9', accent: '#2E7D32' },
  fruits:     { bg: '#FFF3E0', accent: '#E65100' },
  dairy:      { bg: '#FFFAF0', accent: '#F57F17' },
  bakery:     { bg: '#F8EAD6', accent: '#5D4037' },
  spices:     { bg: '#FFEBE6', accent: '#BF360C' },
  staples:    { bg: '#F3F1E7', accent: '#5D4037' },
  beverages:  { bg: '#E5F0FA', accent: '#1565C0' },
  snacks:     { bg: '#F0E5F5', accent: '#6A1B9A' },
  other:      { bg: '#F0E5F5', accent: '#6A1B9A' },
};

const make = (id, em, name, category, unit, meta, price, oldPrice, opts = {}) => ({
  id, em, name, category, unit, meta,
  price, oldPrice, rating: opts.rating || '4.7',
  season: opts.season || 'all',
  description: opts.description || `${name} sourced from local farms. Hand-picked at peak freshness and delivered within hours of harvest. Stored in our cold-chain to lock in flavour and nutrients.`,
  badges: opts.badges || [],
});

export const HARVEST = [
  make('p1', '🥭', 'Alphonso mango, Ratnagiri',  'fruits',     'kg', '1 box · 12 pcs', 449, 699, { rating: '4.8', season: 'summer', badges: [{ tone: 'red', label: '35% off' }, { tone: 'green', label: 'Day-fresh' }] }),
  make('p2', '🍅', 'Country tomatoes',            'vegetables', 'kg', '500 g',          38,   48, { rating: '4.6', badges: [{ tone: 'green', label: 'Local farm' }] }),
  make('p3', '🥬', 'Baby spinach',                'vegetables', 'kg', '200 g pack',     45, undefined, { rating: '4.9', badges: [{ tone: 'warm', label: 'New' }] }),
  make('p4', '🍓', 'Strawberries, Mahabaleshwar', 'fruits',     'kg', '250 g punnet',  120,  160, { rating: '4.7', season: 'winter', badges: [{ tone: 'red', label: 'Last 6 boxes' }] }),
  make('p5', '🥦', 'Broccoli florets',            'vegetables', 'kg', '300 g',          64,   80, { rating: '4.5', badges: [{ tone: 'green', label: 'Day-fresh' }] }),
];

export const BESTSELLERS = [
  make('p6',  '🥛', 'Farm milk, full cream',   'dairy',  'L',   '1 L · daily fresh',   68, undefined, { rating: '4.9', badges: [{ tone: 'green', label: '#1 Bestseller' }] }),
  make('p7',  '🧈', 'Salted butter, white',    'dairy',  'kg',  '200 g block',        110, 125, { rating: '4.8', badges: [{ tone: 'green', label: 'Bestseller' }] }),
  make('p8',  '🍞', 'Sourdough loaf',          'bakery', 'pc',  '500 g · stone-baked',185, undefined, { rating: '4.7', badges: [{ tone: 'warm', label: 'Just baked' }] }),
  make('p9',  '🥚', 'Brown eggs, free-range',  'dairy',  'pcs', '10 pcs',              95, 110, { rating: '4.8', badges: [{ tone: 'green', label: 'Free-range' }] }),
  make('p10', '🌶️', 'Red chilli powder',       'spices', 'kg',  '200 g jar',          140, undefined, { rating: '4.6', badges: [{ tone: 'green', label: 'Fresh-ground' }] }),
];

export const RELATED = [
  make('p11', '🥭', 'Kesar mango, Junagadh',   'fruits', 'kg', '12 pcs',        399, 499, { rating: '4.7', season: 'summer', badges: [{ tone: 'red',   label: '20% off' }] }),
  make('p12', '🥥', 'Tender coconut',          'fruits', 'pc', '2 pcs',         120, undefined, { rating: '4.6', badges: [{ tone: 'green', label: 'Day-fresh' }] }),
  make('p13', '🍌', 'Yelakki bananas',         'fruits', 'kg', '1 dozen',        74, undefined, { rating: '4.8', badges: [{ tone: 'green', label: 'Local farm' }] }),
  make('p14', '🍈', 'Honeydew melon',          'fruits', 'pc', '1 pc',          165, undefined, { rating: '4.5', badges: [{ tone: 'green', label: 'Sweet' }] }),
  make('p15', '🍇', 'Black grapes, Nashik',    'fruits', 'kg', '500 g',          89, 110, { rating: '4.6', badges: [{ tone: 'green', label: 'Bestseller' }] }),
];

export function findProduct(id) {
  const all = [...HARVEST, ...BESTSELLERS, ...RELATED];
  return all.find((p) => p.id === id);
}

export function similarProducts(id, category, limit = 5) {
  const all = [...HARVEST, ...BESTSELLERS, ...RELATED];
  return all.filter((p) => p.id !== id && (!category || p.category === category)).slice(0, limit);
}
