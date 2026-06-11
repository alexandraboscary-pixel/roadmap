"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

// Résultat renvoyé aux formulaires : soit une erreur à afficher, soit une
// redirection (gérée directement ici via redirect()).
export type AuthResult = { error: string } | undefined

// Connexion par email + mot de passe.
export async function login(_prev: AuthResult, formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: "Email ou mot de passe incorrect." }
  }

  revalidatePath("/", "layout")
  redirect("/")
}

// Inscription : le profil est créé automatiquement par un trigger Supabase.
export async function signup(_prev: AuthResult, formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({ email, password })

  if (error) {
    return { error: "Inscription impossible. Vérifiez l'email et le mot de passe (6 caractères min)." }
  }

  // Si la confirmation par email est activée, aucune session n'est créée :
  // on renvoie vers la connexion avec un message.
  if (!data.session) {
    redirect("/login?confirm=1")
  }

  revalidatePath("/", "layout")
  redirect("/")
}

// Déconnexion : efface la session puis renvoie vers la page de connexion.
export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/login")
}
