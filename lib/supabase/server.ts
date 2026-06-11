import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import type { Database } from "@/lib/database.types"

// Client Supabase côté serveur : lit/écrit les cookies de session.
// À utiliser dans les Server Components et les Server Actions.
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          // En lecture seule (Server Component), l'écriture des cookies peut
          // échouer : le middleware se charge de rafraîchir la session.
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Ignoré volontairement : appelé depuis un Server Component.
          }
        },
      },
    }
  )
}
