import { createBrowserClient } from "@supabase/ssr"
import type { Database } from "@/lib/database.types"

// Client Supabase côté navigateur : utilisé dans les composants "use client".
// La clé anon est publique (les accès sont protégés par la RLS).
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
