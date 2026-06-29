/** @type {import('next').NextConfig} */

// Server-only backend URL — note: NO `NEXT_PUBLIC_` prefix, so it is never
// inlined into the browser bundle. The client only ever calls same-origin
// `/api/*`; the rewrite below proxies those to the backend from the server, so
// the real backend address never appears in the browser or network tab.
const backend = process.env.API_BACKEND_URL || 'http://localhost:3000';
let apiHost = 'localhost';
try { apiHost = new URL(backend).hostname; } catch {}

const nextConfig = {
  reactCompiler: true,
  images: {
    // Cache optimized images for 7 days even when the upstream image sends no
    // Cache-Control header. The browser honors this, so once an image loads it
    // is served from cache and never refetched while scrolling. (Next 16
    // defaults this to 4h.)
    minimumCacheTTL: 60 * 60 * 24 * 7,
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: '127.0.0.1' },
      { protocol: 'http', hostname: apiHost },
    ],
  },
  // Same-origin API proxy. `afterFiles` runs after the app's own routes, so the
  // local /api/maps and /api/dev handlers are served as-is; every other /api/*
  // request is transparently forwarded to the backend gateway server-side.
  async rewrites() {
    return {
      afterFiles: [
        { source: '/api/:path*', destination: `${backend}/api/:path*` },
      ],
    };
  },
};

export default nextConfig;
