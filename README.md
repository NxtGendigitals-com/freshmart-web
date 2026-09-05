# FreshMart Web (Khetan Mart)

The customer-facing web storefront for **Khetan Mart** — a 10-minute grocery delivery service. Built with the Next.js App Router, it mirrors the mobile app's shopping flow: browse produce from nearby farms, build a cart, check serviceability, and place COD / PhonePe orders with live order tracking.

> **Heads up:** this repo pins a build of Next.js with breaking changes from what you may know. Read the relevant guide in `node_modules/next/dist/docs/` before writing code, and see `AGENTS.md`.

## Tech stack

- **Next.js 16** (App Router) + **React 19**
- **Redux Toolkit** + **react-redux** for cart, auth, location and wishlist state
- **socket.io-client** for realtime order tracking and vendor availability
- **Tailwind CSS v4** with design tokens in `src/app/globals.css`
- **lucide-react** icons; **Inter / Fraunces / JetBrains Mono** via `next/font`

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

### Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server on port **3001** |
| `npm run build` | Production build |
| `npm start` | Serve the production build on port **3001** |
| `npm run lint` | ESLint |

### Environment

Configuration lives in `.env` (consumed by `src/lib/api.js` and the maps helpers):

| Variable | Description |
|---|---|
| `API_BACKEND_URL` | API gateway base URL (server-side; default `http://localhost:3000`) |
| `NEXT_PUBLIC_SOCKET_URL` | Socket server URL (default `http://localhost:3010`) |
| `GOOGLE_MAPS_KEY` / `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | Google Maps keys |
| `NEXT_PUBLIC_TEST_MODE` | Enables test/dev helpers |

The web client talks to the backend microservices through the API gateway — it is **not** a standalone app.

## Project layout

```
src/
  app/             App Router routes (home, browse, search, product, cart,
                   checkout, orders, track, wishlist, profile, notifications,
                   help-support, faq, legal, promo-codes, saved-addresses, login)
  components/      Shared UI — NavBar, Footer, Shell, ProductCard, ServiceAlertBar…
  lib/             API client, products/orders/auth helpers, socket, availability
  redux/           Store, slices (auth, cart, location, wishlist, language) & Providers
  middleware.js    Route protection (redirects guarded routes to /login)
```

Most pages are composed via `components/Shell.jsx` (TopBar → NavBar → ServiceAlertBar → content → Footer). Location-aware product availability is shared through `lib/availabilityContext.jsx` so a single fetch feeds every surface; a red `ServiceAlertBar` appears under the navbar when no vendor is available nearby or the location isn't serviceable.

## Notes

- Auth uses an OTP flow (`lib/auth.js`); guarded routes are enforced in `src/middleware.js`. Referral links (`/login?ref=CODE`) prefill the signup form.
- Realtime: the socket (re)connects on login/token-refresh; `vendor:availability` events refresh the catalog live, and order tracking subscribes per-order.
- See `pending.md` for backend-wiring status and `changelog.md` for release history.
