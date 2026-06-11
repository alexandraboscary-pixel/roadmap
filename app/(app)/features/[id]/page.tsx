import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, CalendarDays, Gauge } from "lucide-react"
import { CommentForm } from "@/components/features/comment-form"
import { DeleteFeatureButton } from "@/components/features/delete-feature-button"
import { FeatureForm } from "@/components/features/feature-form"
import { updateFeature } from "@/app/(app)/features/actions"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  priorityClassName,
  priorityLabel,
  statusLabel,
} from "@/lib/constants"
import { displayName, formatDate, initials } from "@/lib/format"
import { cn } from "@/lib/utils"
import { requireProfile, isAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import type { FeatureWithModule, Person } from "@/lib/types"
import type { Tables } from "@/lib/database.types"

// Libellé FR d'un évènement d'historique (avec valeurs lisibles pour le statut).
function describeEvent(event: Tables<"features_history_detailed">): string {
  if (event.event_type === "status_change") {
    const from = statusLabel(event.old_value ?? "")
    const to = statusLabel(event.new_value ?? "")
    return `Statut changé de « ${from} » à « ${to} »`
  }
  if (event.event_type === "created") return "Feature créée"
  // Cas générique : on affiche le type brut et la transition si présente.
  const transition =
    event.old_value || event.new_value
      ? ` : ${event.old_value ?? "∅"} → ${event.new_value ?? "∅"}`
      : ""
  return `${event.event_type ?? "Évènement"}${transition}`
}

export default async function FeatureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const featureId = Number(id)
  if (!featureId) notFound()

  const profile = await requireProfile()
  const supabase = await createClient()

  // La feature avec son module.
  const { data: feature } = await supabase
    .from("features")
    .select("*, modules(id, name, color)")
    .eq("id", featureId)
    .single<FeatureWithModule>()

  if (!feature) notFound()

  // Données annexes : personnes, modules, commentaires, historique.
  const [{ data: people }, { data: modules }, { data: comments }, { data: history }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, firstname, lastname, photo, email")
        .order("firstname", { ascending: true }),
      supabase
        .from("modules")
        .select("id, name")
        .order("name", { ascending: true }),
      supabase
        .from("comments")
        .select("*")
        .eq("feature_id", featureId)
        .order("created_at", { ascending: true }),
      supabase
        .from("features_history_detailed")
        .select("*")
        .eq("feature_id", featureId)
        .order("created_at", { ascending: false }),
    ])

  const peopleList = (people as Person[]) ?? []
  const peopleMap = new Map(peopleList.map((p) => [p.id, p]))

  const author = feature.user_id ? peopleMap.get(feature.user_id) : null
  const assignee = feature.assigned_to ? peopleMap.get(feature.assigned_to) : null
  const canEdit = isAdmin(profile) || feature.assigned_to === profile.id

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Retour au tableau
      </Link>

      {/* En-tête : titre, statut, priorité */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold">{feature.title}</h1>
          {canEdit && <DeleteFeatureButton featureId={feature.id} />}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{statusLabel(feature.status)}</Badge>
          <Badge
            variant="secondary"
            className={priorityClassName(feature.priority)}
          >
            {priorityLabel(feature.priority)}
          </Badge>
          {feature.modules && (
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <span
                className="size-2 rounded-full"
                // Couleur dynamique venue de la base : seul cas où l'inline est justifié.
                style={{ backgroundColor: feature.modules.color ?? "#94a3b8" }}
              />
              {feature.modules.name}
            </span>
          )}
        </div>

        {feature.description && (
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {feature.description}
          </p>
        )}

        <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>Assignée à</span>
            {assignee ? (
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <Avatar className="size-5">
                  {assignee.photo && <AvatarImage src={assignee.photo} alt="" />}
                  <AvatarFallback className="text-[9px]">
                    {initials(assignee)}
                  </AvatarFallback>
                </Avatar>
                {displayName(assignee)}
              </span>
            ) : (
              <span>Personne</span>
            )}
          </div>

          {feature.due_date && (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-4" />
              {formatDate(feature.due_date)}
            </div>
          )}

          {feature.difficulty != null && (
            <div className="flex items-center gap-1.5">
              <Gauge className="size-4" />
              Difficulté {feature.difficulty}/5
            </div>
          )}

          {author && <div>Créée par {displayName(author)}</div>}
        </dl>
      </header>

      {/* Édition réservée aux admins / personne assignée */}
      {canEdit && (
        <section className="space-y-4 rounded-lg border p-5">
          <h2 className="text-lg font-medium">Modifier</h2>
          <FeatureForm
            action={updateFeature}
            featureId={feature.id}
            modules={modules ?? []}
            people={peopleList}
            defaultValues={{
              title: feature.title,
              description: feature.description ?? "",
              status: feature.status as "to_do" | "in_progress" | "done",
              priority: feature.priority as "low" | "medium" | "high",
              difficulty:
                feature.difficulty != null ? String(feature.difficulty) : "none",
              due_date: feature.due_date ?? "",
              module_id:
                feature.module_id != null ? String(feature.module_id) : "none",
              assigned_to: feature.assigned_to ?? "none",
            }}
          />
        </section>
      )}

      {/* Commentaires */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium">
          Commentaires ({comments?.length ?? 0})
        </h2>

        <ul className="space-y-3">
          {comments?.map((comment) => {
            const commentAuthor = peopleMap.get(comment.user_id)
            return (
              <li key={comment.id} className="rounded-lg border p-3">
                <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Avatar className="size-5">
                    {commentAuthor?.photo && (
                      <AvatarImage src={commentAuthor.photo} alt="" />
                    )}
                    <AvatarFallback className="text-[9px]">
                      {initials(commentAuthor)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-foreground">
                    {displayName(commentAuthor)}
                  </span>
                  <span>{formatDate(comment.created_at)}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm">{comment.content}</p>
              </li>
            )
          })}
          {comments?.length === 0 && (
            <li className="text-sm text-muted-foreground">
              Aucun commentaire pour l’instant.
            </li>
          )}
        </ul>

        <CommentForm featureId={feature.id} />
      </section>

      {/* Historique (lecture seule) */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium">Historique</h2>
        <ol className="space-y-2">
          {history?.map((event) => (
            <li
              key={event.id}
              className={cn(
                "flex flex-wrap items-baseline gap-2 text-sm",
                "border-l-2 pl-3"
              )}
            >
              <span>{describeEvent(event)}</span>
              <span className="text-xs text-muted-foreground">
                {formatDate(event.created_at)}
                {(event.firstname || event.lastname) &&
                  ` — ${[event.firstname, event.lastname]
                    .filter(Boolean)
                    .join(" ")}`}
              </span>
            </li>
          ))}
          {history?.length === 0 && (
            <li className="text-sm text-muted-foreground">
              Aucun évènement enregistré.
            </li>
          )}
        </ol>
      </section>
    </div>
  )
}
