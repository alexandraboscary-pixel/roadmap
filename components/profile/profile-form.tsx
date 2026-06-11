// Composant client : il gère l'état du formulaire de profil
// et l'affichage des erreurs renvoyées par la Server Action.
"use client"

import { useActionState } from "react"
import { updateProfile } from "@/app/(app)/profile/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Profile } from "@/lib/auth"
import type { FormResult } from "@/app/(app)/profile/actions"

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState<FormResult, FormData>(
    updateProfile,
    undefined
  )

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={profile.email}
          disabled
          readOnly
        />
        <p className="text-xs text-muted-foreground">
          L&apos;email ne peut pas être modifié.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="firstname">Prénom</Label>
        <Input
          id="firstname"
          name="firstname"
          type="text"
          defaultValue={profile.firstname ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="lastname">Nom</Label>
        <Input
          id="lastname"
          name="lastname"
          type="text"
          defaultValue={profile.lastname ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="photo">URL de la photo</Label>
        <Input
          id="photo"
          name="photo"
          type="url"
          defaultValue={profile.photo ?? ""}
          placeholder="https://example.com/photo.jpg"
        />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  )
}
