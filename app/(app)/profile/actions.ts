"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

// Résultat commun aux formulaires.
export type FormResult = { error: string } | undefined

// Mise à jour du profil de l'utilisateur connecté.
export async function updateProfile(
  _prev: FormResult,
  formData: FormData
): Promise<FormResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const firstname = String(formData.get("firstname") ?? "").trim() || null
  const lastname = String(formData.get("lastname") ?? "").trim() || null
  const photo = String(formData.get("photo") ?? "").trim() || null

  const { error } = await supabase
    .from("profiles")
    .update({ firstname, lastname, photo })
    .eq("id", user.id)

  if (error) {
    return { error: "Mise à jour impossible." }
  }

  revalidatePath("/", "layout")
  revalidatePath("/profile")
  return undefined
}
