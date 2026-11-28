// ============================================================
// PowerWatch — Browser (client-side) Supabase client
// ============================================================
import { createBrowserClient } from '@supabase/ssr';

/**
 * Returns a singleton Supabase client for use in Client Components.
 * Reads public env vars injected by Next.js at build time.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
