import { NextResponse } from 'next/server';

// Next.js 16 proxy (the former middleware).
// It redirects based on the presence of the httpOnly auth cookie.
// Real token verification still happens on every API route in the Express backend.
const PUBLIC_PATHS = ['/login'];

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const hasToken = Boolean(request.cookies.get('token')?.value);
  const isPublic = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  if (!hasToken && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }

  if (hasToken && isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api-proxy|_next/static|_next/image|favicon.ico|.*\\..*$).*)'],
};
