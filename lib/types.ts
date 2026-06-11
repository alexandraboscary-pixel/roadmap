import type { Tables } from "@/lib/database.types"

// Une feature accompagnée de son module (jointure PostgREST via module_id).
export type FeatureWithModule = Tables<"features"> & {
  modules: Pick<Tables<"modules">, "id" | "name" | "color"> | null
}

// Infos minimales d'une personne, utilisées pour afficher auteur / assigné.
export type Person = Pick<
  Tables<"profiles">,
  "id" | "firstname" | "lastname" | "photo" | "email"
>

// Table de correspondance id -> personne, pour résoudre les utilisateurs
// (la colonne assigned_to n'a pas de clé étrangère, on ne peut pas la joindre).
export type PeopleMap = Map<string, Person>
