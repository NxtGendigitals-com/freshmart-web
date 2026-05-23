# Freshmart Web — Plan

Web counterpart of the Freshmart customer mobile app (`Freshmart-app`). Built with Next.js 16 (App Router), JavaScript, Tailwind CSS. Talks to the same backend (`Freshmart/`) via the API gateway. Customer-facing only (vendors/riders/admin have their own panels).

---

## 1. Backend Surface (consumed by web)

Gateway base path: `/api`. All customer routes use JWT (stored client-side after login).

### Auth — `/api/auth`
- `POST /send-otp`, `POST /verify-otp` — phone OTP sign-in
- `POST /register` — name + email + confirmEmail + phone
- `POST /login-email`, `POST /register-email` — legacy email/password
- `POST /google`, `POST /apple` — social login
- `POST /refresh`, `POST /logout`

### User — `/api/users`
- `GET /check-serviceability?lat=&lng=` — **public**, checks if vendors deliver to coords
- `GET /me`, `PATCH /me` — profile (name, email, avatar, prefs)
- `GET /me/addresses`, `POST /me/addresses`, `DELETE /me/addresses/:id`
- `GET /me/wishlist`, `POST /me/wishlist`, `DELETE /me/wishlist/:productId`

### Products — `/api/products` (GET is public)
- `GET /?category=&search=&lang=` — list/filter
- `GET /categories?lang=`
- `GET /:id` — product details

### Orders — `/api/orders` (auth)
- `POST /check-stock` — pre-checkout validation
- `POST /validate-coupon` — promo code check
- `POST /` — place order
- `GET /` — my orders
- `GET /:id` — order details
- `PATCH /:id/cancel`
- `POST /:id/rate`

### Payments — `/api/payments` (auth)
- `POST /create-order` — PhonePe init
- `POST /cod-confirm` — Cash on Delivery
- `GET /status/:merchantTransactionId`

### Delivery / Tracking
- Order details endpoint returns rider/route info
- Socket service (port 3010) for live rider location + order status push

### Notifications — `/api/notifications` (auth)
- FCM/Web-push token registration
- Read notification list

### Support — `/api/support` (auth)
- `POST /queries` — submit ticket
- `GET /queries` — my tickets
- `POST /queries/:id/customer-reply`

### Public Content
- `GET /api/banners` — homepage banners
- `GET /api/deal-of-day` — daily deal

---

## 2. App Flow (mirrored from `Freshmart-app`)

1. **First open** → ask/detect location → `check-serviceability`
   - If serviceable: continue to Home
   - If not: blocking "Service Not Available" screen with "Change Address"
2. **Auth gate** for cart actions, checkout, orders, profile — login via OTP (or email/social)
3. **Home** (banners, categories, deal of the day, featured products, active order strip)
4. **Browse / Search** → category grid → product list → product detail
5. **Wishlist** (heart toggle on products)
6. **Cart** → **Checkout** (address pick + coupon + payment method) → **Payment** (PhonePe / COD) → **Order Placed**
7. **Orders list** → **Order details** → **Track order** (live map + status timeline + rider info)
8. **Rate & review** after delivery
9. **Profile** hub → addresses, notifications, wishlist, promo codes, help/support, profile edit, logout

---

## 3. Page List (to design)

Pages will be designed one by one — user will provide design references; this list is the agreed scope.

### Public / Pre-auth
1. **Splash / Location Check** — initial loader, serviceability check, "Not Serviceable" blocker
2. **Select Location** — map picker + search address + use current location
3. **Login** — phone OTP entry + "continue with email / Google / Apple"
4. **OTP Verify** — 6-digit code, resend timer
5. **Register** — name, email, confirm email, phone (post-OTP first-time users)

### Main Tabs (authenticated shell with persistent bottom/side nav)
6. **Home** — top bar (location + bell), search, banners carousel, categories row, deal of the day, featured/trending products, active-order strip
7. **Browse / Categories** — category tiles + sub-aisles + filters
8. **Search** — search input, suggestions, results grid, recent searches
9. **Cart** — line items, qty controls, coupon input, totals, "Proceed to checkout"
10. **Orders** — tabs: Active / Past, list cards with status chip
11. **Profile** — avatar header, menu sections (Account, Orders & Help, Preferences), logout

### Product / Shopping
12. **Product Detail** — gallery, name, price, unit, description, qty/add-to-cart, wishlist toggle, related products
13. **Wishlist** — saved products grid, move-to-cart

### Checkout flow
14. **Checkout** — address selector, delivery slot, payment method, promo code, order summary, place order
15. **Payment Gateway Redirect / Status** — pending / success / failed states
16. **Order Confirmation / Success** — summary, ETA, "Track Order" CTA

### Order
17. **Order Details** — items, prices, address, payment, invoice, status timeline, actions (cancel / rate / reorder / support)
18. **Track Order** — live map with rider pin, status steps, ETA, call/chat rider
19. **Rate & Review** — stars, comments, per-item rating

### Profile sub-pages
20. **Profile Edit** — name, email, avatar upload
21. **Saved Addresses** — list, add/edit/delete, set default
22. **Add / Edit Address** — map + form (label, line1, landmark, etc.)
23. **Notifications** — list of in-app notifications, read/unread
24. **Promo Codes** — available coupons, apply/copy
25. **Help & Support** — list of queries / FAQ entry points, "New ticket" CTA
26. **Support Query Detail** — thread view (customer ↔ admin replies), reply box
27. **About / Legal** — terms, privacy, app version (optional, low priority)

### Error / Utility
28. **404 / Not Found**
29. **Offline / Error State** (shared component)

---

## 4. Tech Decisions

- **Framework:** Next.js 16 App Router, JS, Tailwind v4
- **Auth storage:** httpOnly cookie preferred (else `localStorage` token + refresh)
- **API client:** thin `fetch` wrapper mirroring `store/api.ts` (`authFetch`)
- **State:** React Context for `user`, `cart`, `wishlist`, `location`, `activeOrder` (1:1 with mobile)
- **Maps:** Google Maps JS API (or MapLibre) for select-location + track-order
- **Realtime:** `socket.io-client` against socket service for live tracking + order updates
- **Payments:** PhonePe redirect flow → status page polls `/payments/status/:txnId`
- **Icons:** `lucide-react`
- **Forms:** react-hook-form + zod (validation)
- **Routing:** App Router segments mirror page list above

---

## 5. Process

User will provide design (image / Figma / description) per page. For each page Claude will:
1. Build the route under `src/app/...`
2. Wire data fetching against the gateway
3. Use Tailwind for styling — match design pixel-faithfully
4. Add to shared layout/nav as needed

Designs will be supplied one by one — no page implementation begins until its design is delivered.
