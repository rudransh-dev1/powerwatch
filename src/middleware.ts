// ============================================================
// PowerWatch — Next.js Middleware
// Protects portal routes and refreshes auth sessions.
// ============================================================
import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

/** Routes that never require authentication */
const PUBLIC_PATHS = ['/', '/auth'];

/**
 * Determine the login page a user should be redirected to based
 * on the protected route they tried to access.
 */
function getLoginRedirect(pathname: string): string {
  if (pathname.startsWith('/department')) return '/auth/dept-login';
  if (pathname.startsWith('/admin')) return '/auth/admin-login';
  return '/auth/citizen-login';
}

/**
 * Returns true when the requested path is publicly accessible.
 */
function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Always refresh the session so cookies stay up-to-date
  const { supabaseResponse, user } = await updateSession(request);

  // Public paths — allow through
  if (isPublicPath(pathname)) {
    return supabaseResponse;
  }

  // Admin portal check (uses powerwatch_admin cookie)
  if (pathname.startsWith('/admin')) {
    const hasAdminCookie = request.cookies.get('powerwatch_admin')?.value === 'true';
    if (!hasAdminCookie) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/auth/admin-login';
      loginUrl.searchParams.set('redirectTo', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  // Department portal check (uses powerwatch_dept cookie or Supabase user)
  if (pathname.startsWith('/department')) {
    const hasDeptCookie = Boolean(request.cookies.get('powerwatch_dept')?.value);
    if (!hasDeptCookie && !user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/auth/dept-login';
      loginUrl.searchParams.set('redirectTo', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  // Citizen portal check (uses powerwatch_citizen cookie or Supabase user)
  if (pathname.startsWith('/citizen')) {
    const hasCitizenCookie = Boolean(request.cookies.get('powerwatch_citizen')?.value);
    if (!hasCitizenCookie && !user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = getLoginRedirect(pathname);
      loginUrl.searchParams.set('redirectTo', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimisation)
     * - favicon.ico & common static assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
