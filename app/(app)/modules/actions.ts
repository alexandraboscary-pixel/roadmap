"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

// Résultat commun aux formulaires de module.
export type FormResult = { error: string } | undefined

// Création d'un module (réservée aux admins par la RLS).
export async function createModule(
  _prev: FormResult,
  formData: FormData
): Promise<FormResult> {
  const name = String(formData.get("name") ?? "").trim()
  const color = String(formData.get("color") ?? "").trim() || null

  if (!name) {
    return { error: "Le nom du module est obligatoire." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("modules")
    .insert({ name, color })

  if (error) {
    return { error: "Action réservée aux administrateurs." }
  }

  revalidatePath("/modules")
  return undefined
}

// Modification d'un module (réservée aux admins par la RLS).
export async function updateModule(
  _prev: FormResult,
  formData: FormData
): Promise<FormResult> {
  const id = Number(formData.get("id"))
  const name = String(formData.get("name") ?? "").trim()
  const color = String(formData.get("color") ?? "").trim() || null

  if (!id) {
    return { error: "Module introuvable." }
  }

  if (!name) {
    return { error: "Le nom du module est obligatoire." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("modules")
    .update({ name, color })
    .eq("id", id)

  if (error) {
    return { error: "Action réservée aux administrateurs." }
  }

  revalidatePath("/modules")
  return undefined
}
