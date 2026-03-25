import { createClient } from "@supabase/supabase-js";

/**
 * Server-only client with the service role key. Bypasses RLS for admin
 * aggregates, running draws across all entries, and public result reads.
 * Never import this module from client components.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return null;
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
