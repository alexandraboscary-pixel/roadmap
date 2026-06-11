// Composant client : il gère l'état du formulaire de création de module
// et l'affichage des erreurs renvoyées par la Server Action.
"use client"

import { useActionState, useEffect, useRef } from "react"
import { createModule } from "@/app/(app)/modules/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { FormResult } from "@/app/(app)/modules/actions"

export function ModuleForm() {
  const [state, formAction, pending] = useActionState<FormResult, FormData>(
    createModule,
    undefined
  )
  const formRef = useRef<HTMLFormElement>(null)

  // Reset le formulaire après un succès (pas d'erreur).
  useEffect(() => {
    if (!state?.error && formRef.current) {
      formRef.current.reset()
    }
  }, [state])

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nom du module</Label>
        <Input
          id="name"
          name="name"
          type="text"
          required
          placeholder="Authentification, Paiement..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="color">Couleur (optionnel)</Label>
        <Input
          id="color"
          name="color"
          type="color"
          defaultValue="#94a3b8"
        />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Création…" : "Créer le module"}
      </Button>
    </form>
  )
}
