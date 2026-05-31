/** @type {import('next').NextConfig} */

// The backend host is configured at runtime, so allow it explicitly for the
// image optimizer (dev is plain-http localhost) plus any https CDN the gateway
// might hand back as a `coverImage`/`icon`/banner URL.
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';
let apiHost = 'localhost';
try { apiHost = new URL(apiBase).hostname; } catch {}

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
};

export default nextConfig;
