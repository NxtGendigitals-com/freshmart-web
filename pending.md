# FreshMart Web — Pending Work

Updated 2026-05-17 after the second backend-wiring pass (banners, deal-of-day, social login, cancel order, FCM tokens, serviceability socket, product-detail rewrite). ✅ done · ⚠️ partial · ❌ not started.

---

## 1. Backend wiring

| Page | Status | Notes |
|---|---|---|
| Home, Browse, Search, Product, Bestsellers | ✅ | All read from `/api/products` via `src/lib/products.js`. Sample data is now only a fallback when the gateway is offline. |
| Cart | ✅ | Calls `POST /api/orders/check-stock` before checkout. |
| Checkout | ✅ | Addresses come from `GET /api/users/me/addresses`. Coupon code validates via `POST /api/orders/validate-coupon`. Place-order uses `apiPlaceOrder` → COD / PhonePe branches. |
| Orders + Order Detail | ✅ | Both pages fetch from `/api/orders` and `/api/orders/:id` and gracefully fall back. |
| Track | ✅ | `socket.io-client` subscribes to `subscribe:order`, listens for `rider:location` + `order:status`. Map area is still a placeholder. |
| Wishlist | ✅ | Local toggles now also fire `POST` / `DELETE /api/users/me/wishlist`. Page pulls canonical list with `GET .../wishlist` on auth. |
| Profile | ✅ | Dispatches `fetchMe` on mount when an access token exists. |
| Notifications | ✅ | Fetched from `/api/notifications` with fallback. (Push-token registration helper exists but not invoked yet — see §3.) |
| Support thread | ✅ | List + thread fetch from `/api/support/queries`. Reply uses existing `customer-reply` endpoint. |
| Promo codes | ❌ | No backend endpoint exists — page still uses static cards. |

---

## 2. Maps & realtime

- ✅ **Select Location** — `Use my current location` calls `GET /api/users/check-serviceability?lat=&lng=` and writes `serviceable` into Redux.
- ✅ **Track Order** — socket connection is live; map remains a CSS placeholder.
- ❌ **Google Maps JS API** integration in Select Location, Add Address, Track Order (rider marker animation).
- ❌ **Active-order strip** (persistent "Order on the way" banner from the mobile app).

---

## 3. Auth & security

- ✅ Route protection via `src/middleware.js` — guards `/checkout`, `/orders`, `/profile`, `/wishlist`, `/notifications`, `/saved-addresses`, `/promo-codes`, `/help-support` and redirects to `/login?next=...`. Uses a `fm_session` cookie mirrored by the auth slice when tokens are set.
- ✅ Silent token refresh — `rawFetch` retries once on 401 using `POST /api/auth/refresh`. Shared in-flight promise prevents thundering herd.
- ✅ OTP flow uses `lib/auth.js` helpers (`sendOtp` / `verifyOtp` / `loginEmail`) and dispatches `fetchMe` after credentials land.
- ❌ Google / Apple social-login buttons — wire to `/api/auth/google` and `/api/auth/apple` (helpers exist in `lib/auth.js`).
- ❌ FCM / Web-push token registration — helper exists (`registerPushToken`) but no service-worker / permission prompt UI yet.

---

## 4. Product detail still mango-flavoured

Resolution by id works (image / name / price / discount / category / unit / season come from the API). The lower half is still hardcoded:

- ❌ "Choose box size" (half / dozen / two dozen) — mango-specific
- ❌ "Ripeness preference" — mango-specific
- ❌ Long-form "About this product" + "The mango of mangoes" copy
- ❌ Spec table (Variety: Alphonso, Origin: Devgad, …)
- ❌ Nutrition card (per-100g)
- ❌ Farm card "Kulkarni Farm, Devgad"
- ❌ FAQs (all mango)
- ❌ Reviews (static testimonials)

Replace with weight selector (250g / 500g / 1 kg / …) like the mobile app and a generic specs table driven by the API fields.

---

## 5. Mobile / responsive

- ❌ NavBar still has no hamburger menu / bottom tab bar for phones.
- ❌ Hero collage, product detail 2-column, farm spotlight, app-CTA panel all need explicit mobile reflows.

---

## 6. UX polish & system features

- ❌ Global **toast / snackbar** for "Added to cart", "Saved address", network errors, etc.
- ❌ **Loading skeletons** beyond plain "Loading…" text.
- ❌ Global **error boundary** / 500 page.
- ❌ **Offline indicator**.
- ❌ Forms still use minimal validation (no zod / react-hook-form).

---

## 7. Filters & sorting

- ❌ Browse "Filters" button is inert.
- ❌ "Sort: Recommended" doesn't sort.
- Category links work via query string and `getProducts({ category })`; that part is fine.

---

## 8. SEO / metadata

- ❌ Only the root `layout.js` sets metadata. Product / browse / category pages need their own `generateMetadata`.

---

## 9. Visual polish

- ❌ Hero "Live · 7 riders nearby" widget is still static — could subscribe to a socket presence event.
- ❌ `Marquee` component is unused after the home redesign — remove or repurpose.
- ❌ App-CTA QR is CSS art — swap for a real generator when needed.

---

## 10. Backend gaps the frontend is ready for

These would close out more sections once exposed by the API gateway:

- `GET /api/support/queries/:id` (today we list all queries and find the one) — would simplify the support thread page.
- `GET /api/notifications/:id` + a `PATCH .../read` endpoint to mark items read.
- `POST /api/users/me/addresses/:id` (update) for the address-edit affordance in `/saved-addresses`.
- Coupon / promo-code listing endpoint to replace the hardcoded `/promo-codes` cards.

---

## What's left, prioritised

1. **Replace mango-specific product detail copy** with API-driven fields (weight selector, generic spec table, real description / FAQs / reviews).
2. **Mobile responsive pass** — bottom tab bar + hamburger nav.
3. **Toast / snackbar + skeletons + error boundary**.
4. **Real Google Maps** in Select Location, Add Address, Track Order.
5. **Browse filters + sort wired** (`?price_min=…&sort=…`).
6. **Social login + push token registration**.
7. **Per-page SEO metadata**.
