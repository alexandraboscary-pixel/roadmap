import { Board } from "@/components/features/board"
import { requireProfile, isAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import type { FeatureWithModule, Person } from "@/lib/types"

// Page principale : le tableau Roadmap. Server Component qui charge les données
// (features, personnes, modules) puis délègue l'affichage et les filtres au
// composant client Board.
export default async function BoardPage() {
  const profile = await requireProfile()
  const supabase = await createClient()

  // Features avec leur module (jointure via module_id), les plus récentes d'abord.
  const { data: features } = await supabase
    .from("features")
    .select("*, modules(id, name, color)")
    .order("created_at", { ascending: false })

  // Personnes : sert à résoudre l'assigné des cartes et à remplir le filtre.
  const { data: people } = await supabase
    .from("profiles")
    .select("id, firstname, lastname, photo, email")
    .order("firstname", { ascending: true })

  // Modules : alimente le filtre par module.
  const { data: modules } = await supabase
    .from("modules")
    .select("id, name, color")
    .order("name", { ascending: true })

  return (
    <Board
      features={(features as FeatureWithModule[]) ?? []}
      people={(people as Person[]) ?? []}
      modules={modules ?? []}
      currentUserId={profile.id}
      isAdmin={isAdmin(profile)}
    />
  )
}
