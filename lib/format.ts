import type { Person } from "@/lib/types"

// Nom affichable d'une personne : "Prénom Nom", sinon l'email.
export function displayName(person: Person | undefined | null): string {
  if (!person) return "Inconnu"
  const full = [person.firstname, person.lastname].filter(Boolean).join(" ")
  return full || person.email
}

// Initiales pour les avatars (1 à 2 lettres).
export function initials(person: Person | undefined | null): string {
  if (!person) return "?"
  const fromName = [person.firstname?.[0], person.lastname?.[0]]
    .filter(Boolean)
    .join("")
    .toUpperCase()
  return fromName || person.email[0]?.toUpperCase() || "?"
}

// Date lisible en français (ex. "10 juin 2026"). Renvoie "" si vide.
export function formatDate(value: string | null): string {
  if (!value) return ""
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}
