import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { FeatureForm } from "@/components/features/feature-form"
import { createFeature } from "@/app/(app)/features/actions"
import { requireProfile } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import type { Person } from "@/lib/types"

// Page de création d'une feature. Charge les modules et les personnes pour
// alimenter les listes déroulantes, puis affiche le formulaire.
export default async function NewFeaturePage() {
  await requireProfile()
  const supabase = await createClient()

  const { data: modules } = await supabase
    .from("modules")
    .select("id, name")
    .order("name", { ascending: true })

  const { data: people } = await supabase
    .from("profiles")
    .select("id, firstname, lastname, photo, email")
    .order("firstname", { ascending: true })

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Retour au tableau
      </Link>

      <h1 className="text-2xl font-semibold">Nouvelle feature</h1>

      <FeatureForm
        action={createFeature}
        modules={modules ?? []}
        people={(people as Person[]) ?? []}
      />
    </div>
  )
}
