// Composant client : le tableau Roadmap. Il est client car il gère l'état des
// filtres (module / priorité / personne) et recalcule l'affichage à la volée
// sans recharger la page.
"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { FeatureCard } from "@/components/features/feature-card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PRIORITIES, STATUSES } from "@/lib/constants"
import { displayName } from "@/lib/format"
import type { FeatureWithModule, Person } from "@/lib/types"
import type { Tables } from "@/lib/database.types"

// Valeur spéciale d'un filtre quand aucune sélection n'est faite.
const ALL = "all"

export function Board({
  features,
  people,
  modules,
  currentUserId,
  isAdmin,
}: {
  features: FeatureWithModule[]
  people: Person[]
  modules: Pick<Tables<"modules">, "id" | "name" | "color">[]
  currentUserId: string
  isAdmin: boolean
}) {
  const [moduleId, setModuleId] = useState<string>(ALL)
  const [priority, setPriority] = useState<string>(ALL)
  const [assignee, setAssignee] = useState<string>(ALL)

  // Table id -> personne, pour résoudre l'auteur / l'assigné dans les cartes.
  const peopleMap = useMemo(
    () => new Map(people.map((p) => [p.id, p])),
    [people]
  )

  // Applique les trois filtres successivement.
  const filtered = useMemo(() => {
    return features.filter((f) => {
      if (moduleId !== ALL && String(f.module_id) !== moduleId) return false
      if (priority !== ALL && f.priority !== priority) return false
      if (assignee !== ALL && f.assigned_to !== assignee) return false
      return true
    })
  }, [features, moduleId, priority, assignee])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold">Roadmap</h1>
        <Button render={<Link href="/features/new" />} size="sm">
          <Plus className="size-4" />
          Nouvelle feature
        </Button>
      </div>

      {/* Barre de filtres */}
      <div className="flex flex-wrap gap-3">
        <Select value={moduleId} onValueChange={(v) => setModuleId(v ?? ALL)}>
          <SelectTrigger size="sm" className="w-44">
            <SelectValue placeholder="Module" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tous les modules</SelectItem>
            {modules.map((m) => (
              <SelectItem key={m.id} value={String(m.id)}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={priority} onValueChange={(v) => setPriority(v ?? ALL)}>
          <SelectTrigger size="sm" className="w-44">
            <SelectValue placeholder="Priorité" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes priorités</SelectItem>
            {PRIORITIES.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={assignee} onValueChange={(v) => setAssignee(v ?? ALL)}>
          <SelectTrigger size="sm" className="w-44">
            <SelectValue placeholder="Assigné à" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tout le monde</SelectItem>
            {people.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {displayName(p)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Colonnes Kanban : une par statut */}
      <div className="grid gap-4 md:grid-cols-3">
        {STATUSES.map((column) => {
          const cards = filtered.filter((f) => f.status === column.value)
          return (
            <section key={column.value} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">{column.label}</h2>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {cards.length}
                </span>
              </div>

              <div className="space-y-3">
                {cards.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                    Aucune feature
                  </p>
                ) : (
                  cards.map((feature) => (
                    <FeatureCard
                      key={feature.id}
                      feature={feature}
                      people={peopleMap}
                      // Modifiable par un admin ou la personne assignée.
                      canEdit={isAdmin || feature.assigned_to === currentUserId}
                    />
                  ))
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
