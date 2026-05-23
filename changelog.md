# FreshMart Web — Changelog

## 2026-05-16

### Project scaffold
- Bootstrapped Next.js 16.2.6 app with JavaScript, Tailwind CSS v4, App Router, `src/` dir.
- Installed `@reduxjs/toolkit`, `react-redux`, `lucide-react`.
- Added `.env.local` with `NEXT_PUBLIC_API_BASE_URL` (gateway @ :3000), `NEXT_PUBLIC_SOCKET_URL` (:3010), Google Maps keys.
- Authored `plan.md` documenting full page list, backend surface consumed, and flow.

### Theme & shell
- `src/app/globals.css` — Tailwind v4 `@theme` tokens: primary/primary-d/primary-l, tint/tint-2, cream/cream-2, ink scale, accent, accent-warm, mango, line, bg. Fonts: Inter (sans), Fraunces (serif), JetBrains Mono.
- Utilities: `pulse-dot`, `bg-hatch`, `bg-hero-gradient`, `btn-shadow`, `no-scrollbar`.
- `src/app/layout.js` — wired Inter / Fraunces / JetBrains via `next/font/google`, mounted Redux `Providers`.
- Shared components: `TopBar`, `NavBar` (with search + cart + location + auth-aware account), `CategoryRail`, `Footer`, `Logo`, `ProductCard`, `Shell` + `PageHeader`.

### Redux (separate `src/redux/` folder per request)
- `redux/store.js` configures `auth | cart | location | wishlist`.
- `redux/Providers.jsx` wraps `<Provider>` + hydrates each slice from `localStorage` on mount.
- `redux/hooks.js` exposes `useAppDispatch` / `useAppSelector`.
- `redux/slices/authSlice.js` — user, accessToken, refreshToken; `setCredentials`, `setUser`, `logout`; selectors.
- `redux/slices/cartSlice.js` — items, qty, persisted; `addItem`, `updateQty`, `removeItem`, `clearCart`; `selectCartCount`, `selectCartSubtotal`.
- `redux/slices/locationSlice.js` — coords, address, serviceable, loading.
- `redux/slices/wishlistSlice.js` — id list, toggle, `isWishlisted` selector.

### API layer
- `src/lib/api.js` — `apiFetch` wrapper auto-prefixes `API_BASE`, attaches Bearer JWT from `localStorage` (`fm_access_token`). Helpers `api.get/post/patch/put/delete`. Token helpers `getToken`, `setTokens`, `clearTokens`.
- `src/lib/sampleData.js` — placeholder catalog data (`HARVEST`, `BESTSELLERS`, `RELATED`, `CATEGORY_TILES`) used until `/api/products` is wired.

### Pages — first batch (design refs supplied)
- `/(auth)/login` — split brand panel + login/signup tabs, OAuth row, phone/email + password, OTP send, register fields (name, phone, PIN, referral). Hits `POST /api/auth/send-otp` and `POST /api/auth/login-email`.
- `/(auth)/login/otp` — 6-digit OTP entry with auto-focus and resend timer. `POST /api/auth/verify-otp` then stores credentials.
- `/` (Home) — top strip, sticky nav with location/search/cart, category rail, hero gradient + deal cards, category grid (12 tiles), Today's harvest products, deal row, bestsellers, editorial steps strip, footer.
- `/product/[id]` — breadcrumbs, thumbnails + main image with badges/zoom/pager, farm pill, price block with savings, box-size selector (3), ripeness selector (3), qty + add-to-cart + buy-now, delivery card, trust strip, about + spec table + nutrition, farm card, FAQs (`<details>`), reviews summary + 4 review cards, related products grid.

### Pages — second batch (themed to match)
- `/cart` — line items with qty controls, remove, sticky order summary, free delivery >₹399, "Proceed to checkout".
- `/browse` — category hero on filter, filter/sort buttons, 5-col product grid.
- `/search` — focused search box, recent + trending pills, live filter against placeholder catalog.
- `/checkout` — address selector, promo input, payment radio (PhonePe / card / COD), summary aside.
- `/orders` — All / Active / Delivered / Cancelled tabs, status-coloured chips, link to detail.
- `/orders/[id]` — live status timeline (5 steps), rider card, item list, bill aside, delivery address, support shortcut.
- `/track/[id]` — large map placeholder, ETA card overlay, rider panel with call/chat, progress checklist.
- `/profile` — gradient header with avatar + stats, 3 menu sections (Account, Orders & rewards, Help & legal), logout.
- `/wishlist` — empty state + grid using `ProductCard`; ids from `wishlistSlice`.
- `/notifications` — list with status-coloured icons + unread dot.
- `/saved-addresses` — address cards (Home / Office / Other) with default badge, edit/delete actions.
- `/select-location` — search box, "Use my current location" via `navigator.geolocation`, suggestion list with 10-MIN badge.
- `/promo-codes` — coupon cards with copy-to-clipboard.
- `/help-support` — three contact tiles, tickets list with status chips, FAQ accordion.

### Pages — third batch (remaining + full wiring)
- `/profile/edit` — avatar uploader, name/email fields, locked phone, `PATCH /api/users/me`, redirects to `/profile` on success.
- `/saved-addresses/new` — map placeholder + label chips + address form, `POST /api/users/me/addresses`.
- `/help-support/new` — topic picker (5 categories), order-id + subject + body, `POST /api/support/queries` then routes to the created thread.
- `/help-support/[id]` — chat-style thread (customer right, admin left), reply composer, optimistic UI, `POST /api/support/queries/:id/customer-reply`.
- `/orders/[id]/rate` — overall stars (1–5), quick tags, per-item star rating, comment, `POST /api/orders/:id/rate`. Success screen on submit.
- `/order-success` — confirmation card with order id / ETA / total, Track + View order CTAs.
- `/payment/status` — polls `GET /api/payments/status/:txnId` up to 8 times, success → `/order-success`, failure → retry/contact CTAs.
- `/legal` — combined Terms + Privacy + Refunds + Contact.
- `/not-found` — themed 404 with home + browse CTAs.

### Checkout wired end-to-end
- `placeOrder` builds payload from cart, calls `POST /api/orders`.
- COD branch: `POST /api/payments/cod-confirm` → clears cart → `/order-success`.
- Online branch: `POST /api/payments/create-order` → follows `redirectUrl` or lands on `/payment/status` for polling.
- Cart cleared on success in both branches.

### Build & fixes
- Wrapped `useSearchParams` consumers (`/login/otp`, `CategoryRail`, `/order-success`, `/payment/status`) in `Suspense` boundaries for static export.
- Production build: **27 routes** compile clean (`next build` green).

### Folder map
```
freshmart-web/
├── .env.local                   gateway + socket + maps keys
├── plan.md                      page-by-page plan
├── _design-refs/                copied HTML reference designs (auth v3, home v1+v2, product v2)
├── src/
│   ├── app/                     all routes
│   │   ├── layout.js · globals.css · page.js · not-found.js
│   │   ├── (auth)/login/[page + otp/page]
│   │   ├── product/[id]
│   │   ├── browse · search · cart · checkout · wishlist · notifications
│   │   ├── select-location · saved-addresses · saved-addresses/new
│   │   ├── orders · orders/[id] · orders/[id]/rate
│   │   ├── track/[id] · payment/status · order-success
│   │   ├── profile · profile/edit
│   │   ├── promo-codes · help-support · help-support/new · help-support/[id]
│   │   └── legal
│   ├── components/              TopBar · NavBar · CategoryRail · Footer · Logo · ProductCard · Shell
│   ├── lib/                     api.js · sampleData.js
│   └── redux/
│       ├── store.js · Providers.jsx · hooks.js
│       └── slices/              authSlice · cartSlice · locationSlice · wishlistSlice
```
