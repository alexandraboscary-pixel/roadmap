"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"

// Résultat commun aux formulaires de feature.
export type FormResult = { error: string } | undefined

// Transforme une valeur de formulaire vide en null (colonnes optionnelles).
function emptyToNull(value: FormDataEntryValue | null): string | null {
  const text = value ? String(value).trim() : ""
  return text.length > 0 ? text : null
}

// Schéma de validation d'une feature (côté serveur).
const featureSchema = z.object({
  title: z.string().min(1, "Le titre est obligatoire."),
  description: z.string().nullable(),
  status: z.enum(["to_do", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  difficulty: z.number().int().min(1).max(5).nullable(),
  due_date: z.string().nullable(),
  module_id: z.number().int().nullable(),
  assigned_to: z.string().uuid().nullable(),
})

// Lit et valide les champs communs d'une feature depuis un FormData.
function parseFeature(formData: FormData) {
  const difficultyRaw = emptyToNull(formData.get("difficulty"))
  const moduleRaw = emptyToNull(formData.get("module_id"))

  return featureSchema.safeParse({
    title: String(formData.get("title") ?? "").trim(),
    description: emptyToNull(formData.get("description")),
    status: String(formData.get("status") ?? "to_do"),
    priority: String(formData.get("priority") ?? "medium"),
    difficulty: difficultyRaw ? Number(difficultyRaw) : null,
    due_date: emptyToNull(formData.get("due_date")),
    module_id: moduleRaw ? Number(moduleRaw) : null,
    assigned_to: emptyToNull(formData.get("assigned_to")),
  })
}

// Création d'une feature (réservée aux admins par la RLS).
export async function createFeature(
  _prev: FormResult,
  formData: FormData
): Promise<FormResult> {
  const parsed = parseFeature(formData)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { error } = await supabase
    .from("features")
    .insert({ ...parsed.data, user_id: user.id })

  if (error) {
    return { error: "Création impossible (réservée aux administrateurs)." }
  }

  revalidatePath("/")
  redirect("/")
}

// Mise à jour d'une feature (admins ou personne assignée, via la RLS).
export async function updateFeature(
  _prev: FormResult,
  formData: FormData
): Promise<FormResult> {
  const id = Number(formData.get("id"))
  if (!id) return { error: "Feature introuvable." }

  const parsed = parseFeature(formData)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("features")
    .update(parsed.data)
    .eq("id", id)

  if (error) {
    return { error: "Modification impossible (droits insuffisants)." }
  }

  revalidatePath("/")
  revalidatePath(`/features/${id}`)
  redirect(`/features/${id}`)
}

// Changement rapide de statut depuis le tableau (drag-like via un menu).
export async function updateFeatureStatus(id: number, status: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("features")
    .update({ status })
    .eq("id", id)

  if (error) {
    return { error: "Changement de statut impossible (droits insuffisants)." }
  }

  revalidatePath("/")
  revalidatePath(`/features/${id}`)
  return undefined
}

// Suppression d'une feature (admins ou personne assignée).
export async function deleteFeature(id: number) {
  const supabase = await createClient()
  const { error } = await supabase.from("features").delete().eq("id", id)

  if (error) {
    return { error: "Suppression impossible (droits insuffisants)." }
  }

  revalidatePath("/")
  redirect("/")
}

// Ajout d'un commentaire sur une feature.
export async function addComment(
  _prev: FormResult,
  formData: FormData
): Promise<FormResult> {
  const featureId = Number(formData.get("feature_id"))
  const content = String(formData.get("content") ?? "").trim()

  if (!featureId) return { error: "Feature introuvable." }
  if (content.length === 0) return { error: "Le commentaire ne peut pas être vide." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { error } = await supabase
    .from("comments")
    .insert({ feature_id: featureId, content, user_id: user.id })

  if (error) {
    return { error: "Impossible d'ajouter le commentaire." }
  }

  revalidatePath(`/features/${featureId}`)
  return undefined
}
