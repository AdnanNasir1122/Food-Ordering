import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

function isPublicPath(pathname: string): boolean {
  // Publicly accessible before login: home, restaurants, auth screens
  if (
    pathname === '/' ||
    pathname === '/restaurants' ||
    pathname.startsWith('/restaurants/') ||
    pathname === '/login' ||
    pathname === '/register'
  ) return true;
  return false;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Always allow Next.js internals and static assets
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/public')
  ) {
    return NextResponse.next();
  }

  // Always allow NextAuth APIs
  if (pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // Public pages (accessible without auth). Make homepage private as requested.
  if (isPublicPath(pathname)) return NextResponse.next();

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET || 'dev-secret' });

  // If not authenticated, redirect to login with callback
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = `callbackUrl=${encodeURIComponent(pathname + (search || ''))}`;
    return NextResponse.redirect(url);
  }

  // Role-based guards for dashboard areas
  const role = (token as any)?.role as string | undefined;
  if (pathname.startsWith('/dashboard/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/', req.url));
  }
  if (pathname.startsWith('/dashboard/owner') && !(role === 'owner' || role === 'admin')) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Run middleware on all routes except API routes, Next internals and public assets
    '/((?!api|_next/static|_next/image|favicon.ico|images|public).*)',
  ],
};


