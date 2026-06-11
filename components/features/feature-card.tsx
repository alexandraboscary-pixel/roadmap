import Link from "next/link"
import { CalendarDays } from "lucide-react"
import { StatusSelect } from "@/components/features/status-select"
import { Badge } from "@/components/ui/badge"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { priorityClassName, priorityLabel } from "@/lib/constants"
import { displayName, formatDate, initials } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { FeatureWithModule, PeopleMap } from "@/lib/types"

// Carte d'une feature dans le tableau. `canEdit` autorise le changement de
// statut en ligne (admin ou personne assignée).
export function FeatureCard({
  feature,
  people,
  canEdit,
}: {
  feature: FeatureWithModule
  people: PeopleMap
  canEdit: boolean
}) {
  const assignee = feature.assigned_to ? people.get(feature.assigned_to) : null

  return (
    <article className="rounded-lg border bg-card p-3 shadow-sm">
      <div className="mb-2 flex items-start justify-between gap-2">
        <Link
          href={`/features/${feature.id}`}
          className="font-medium leading-tight hover:underline"
        >
          {feature.title}
        </Link>
        <Badge variant="secondary" className={cn("shrink-0", priorityClassName(feature.priority))}>
          {priorityLabel(feature.priority)}
        </Badge>
      </div>

      {feature.modules && (
        <span
          className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <span
            className="size-2 rounded-full"
            // Couleur dynamique venue de la base : seul cas où le style inline est justifié.
            style={{ backgroundColor: feature.modules.color ?? "#94a3b8" }}
          />
          {feature.modules.name}
        </span>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          {assignee ? (
            <Avatar className="size-6">
              {assignee.photo && <AvatarImage src={assignee.photo} alt="" />}
              <AvatarFallback className="text-[10px]">
                {initials(assignee)}
              </AvatarFallback>
            </Avatar>
          ) : (
            <span>Non assignée</span>
          )}
          {assignee && <span>{displayName(assignee)}</span>}
        </div>

        {feature.due_date && (
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            {formatDate(feature.due_date)}
          </span>
        )}
      </div>

      {canEdit && (
        <div className="mt-3">
          <StatusSelect featureId={feature.id} status={feature.status} />
        </div>
      )}
    </article>
  )
}
