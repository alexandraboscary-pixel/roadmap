// Valeurs métier alignées sur la base (colonnes texte `status` et `priority`).
// On centralise ici les libellés FR et les styles pour rester cohérent partout.

export const STATUSES = [
  { value: "to_do", label: "À faire" },
  { value: "in_progress", label: "En cours" },
  { value: "done", label: "Terminé" },
] as const

export type StatusValue = (typeof STATUSES)[number]["value"]

export const PRIORITIES = [
  { value: "low", label: "Basse", className: "bg-slate-100 text-slate-700" },
  { value: "medium", label: "Moyenne", className: "bg-amber-100 text-amber-800" },
  { value: "high", label: "Haute", className: "bg-red-100 text-red-700" },
] as const

export type PriorityValue = (typeof PRIORITIES)[number]["value"]

// Retrouve le libellé FR d'un statut (ou la valeur brute si inconnue).
export function statusLabel(value: string): string {
  return STATUSES.find((s) => s.value === value)?.label ?? value
}

export function priorityLabel(value: string): string {
  return PRIORITIES.find((p) => p.value === value)?.label ?? value
}

export function priorityClassName(value: string): string {
  return (
    PRIORITIES.find((p) => p.value === value)?.className ??
    "bg-slate-100 text-slate-700"
  )
}
