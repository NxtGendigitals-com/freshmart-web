import { NextResponse } from 'next/server';

// Routes that require the user to be signed in (token persisted to localStorage,
// so we can't check it server-side — but we can redirect using a cookie that
// the client sets when it persists the token). Falls back to a soft check via
// a `fm_session` cookie maintained client-side in the auth slice.
const PROTECTED = [
  '/checkout',
  '/orders',
  '/profile',
  '/wishlist',
  '/notifications',
  '/saved-addresses',
  '/promo-codes',
  '/help-support',
];

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const needsAuth = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!needsAuth) return NextResponse.next();

  const session = request.cookies.get('fm_session')?.value;
  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/checkout/:path*', '/orders/:path*', '/profile/:path*', '/wishlist', '/notifications', '/saved-addresses/:path*', '/promo-codes', '/help-support/:path*'],
};
