// ============================================================
// PowerWatch — Server-side Supabase client
// ============================================================
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Creates an authenticated Supabase client for use in Server Components,
 * Server Actions, and Route Handlers.
 *
 * Must be called inside a request context (where cookies() is available).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // setAll is called from a Server Component — the cookie
            // writes will be picked up by the middleware instead.
          }
        },
      },
    },
  );
}
