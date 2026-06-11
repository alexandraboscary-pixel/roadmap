import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import type { Tables } from "@/lib/database.types"

export type Profile = Tables<"profiles">

// Récupère l'utilisateur connecté et son profil.
// Redirige vers /login si personne n'est connecté (sécurité côté serveur,
// en complément du middleware).
export async function requireProfile(): Promise<Profile> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  // Le profil est créé automatiquement à l'inscription (trigger handle_new_user).
  // S'il manque malgré tout, on renvoie un profil minimal pour ne pas planter.
  if (!profile) {
    return {
      id: user.id,
      email: user.email ?? "",
      firstname: null,
      lastname: null,
      photo: null,
      role: "user",
      created_at: "",
      updated_at: null,
    }
  }

  return profile
}

// Vrai si le profil a le rôle admin.
export function isAdmin(profile: Profile): boolean {
  return profile.role === "admin"
}
