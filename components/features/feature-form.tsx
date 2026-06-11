// Composant client : formulaire de création / édition d'une feature.
// Il est client car il utilise react-hook-form (validation à la frappe avec zod)
// et les Select interactifs de base-ui.
"use client"

import { useTransition } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PRIORITIES, STATUSES } from "@/lib/constants"
import { displayName } from "@/lib/format"
import type { FormResult } from "@/app/(app)/features/actions"
import type { Person } from "@/lib/types"
import type { Tables } from "@/lib/database.types"

// Valeur d'un Select quand rien n'est choisi (colonne optionnelle).
const NONE = "none"

// Schéma de validation côté client (miroir du schéma serveur).
const schema = z.object({
  title: z.string().min(1, "Le titre est obligatoire."),
  description: z.string(),
  status: z.enum(["to_do", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  difficulty: z.string(), // "none" ou "1".."5"
  due_date: z.string(),
  module_id: z.string(), // "none" ou l'id du module
  assigned_to: z.string(), // "none" ou l'id de la personne
})

type FormValues = z.infer<typeof schema>

export function FeatureForm({
  action,
  modules,
  people,
  featureId,
  defaultValues,
}: {
  // Server Action à appeler : createFeature ou updateFeature.
  action: (prev: FormResult, formData: FormData) => Promise<FormResult>
  modules: Pick<Tables<"modules">, "id" | "name">[]
  people: Person[]
  featureId?: number
  defaultValues?: Partial<FormValues>
}) {
  const [pending, startTransition] = useTransition()

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      status: "to_do",
      priority: "medium",
      difficulty: NONE,
      due_date: "",
      module_id: NONE,
      assigned_to: NONE,
      ...defaultValues,
    },
  })

  // Construit le FormData attendu par la Server Action, puis l'appelle.
  function onSubmit(values: FormValues) {
    const fd = new FormData()
    if (featureId) fd.set("id", String(featureId))
    fd.set("title", values.title)
    fd.set("description", values.description)
    fd.set("status", values.status)
    fd.set("priority", values.priority)
    fd.set("difficulty", values.difficulty === NONE ? "" : values.difficulty)
    fd.set("due_date", values.due_date)
    fd.set("module_id", values.module_id === NONE ? "" : values.module_id)
    fd.set("assigned_to", values.assigned_to === NONE ? "" : values.assigned_to)

    startTransition(async () => {
      // En cas de succès l'action redirige (la promesse ne se résout pas) ;
      // sinon elle renvoie un message d'erreur à afficher.
      const result = await action(undefined, fd)
      if (result?.error) toast.error(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">Titre</Label>
        <Input id="title" {...register("title")} />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={4} {...register("description")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Statut</Label>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "to_do")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label>Priorité</Label>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "medium")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label>Difficulté</Label>
          <Controller
            control={control}
            name="difficulty"
            render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => field.onChange(v ?? NONE)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Non estimée</SelectItem>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="due_date">Échéance</Label>
          <Input id="due_date" type="date" {...register("due_date")} />
        </div>

        <div className="space-y-2">
          <Label>Module</Label>
          <Controller
            control={control}
            name="module_id"
            render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => field.onChange(v ?? NONE)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Aucun</SelectItem>
                  {modules.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label>Assignée à</Label>
          <Controller
            control={control}
            name="assigned_to"
            render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => field.onChange(v ?? NONE)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Personne</SelectItem>
                  {people.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {displayName(p)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : featureId ? "Enregistrer" : "Créer la feature"}
      </Button>
    </form>
  )
}
