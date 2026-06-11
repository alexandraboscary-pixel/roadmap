import { type NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

// Le middleware s'exécute avant chaque requête : il rafraîchit la session
// Supabase et redirige vers /login si l'utilisateur n'est pas connecté.
export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    // Toutes les routes sauf les fichiers statiques et les images.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
