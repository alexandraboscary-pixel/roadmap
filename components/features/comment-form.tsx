// Composant client : zone d'ajout d'un commentaire. Client car il réinitialise
// le champ après envoi et affiche les erreurs renvoyées par la Server Action.
"use client"

import { useActionState, useEffect, useRef } from "react"
import { addComment, type FormResult } from "@/app/(app)/features/actions"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function CommentForm({ featureId }: { featureId: number }) {
  const [state, formAction, pending] = useActionState<FormResult, FormData>(
    addComment,
    undefined
  )
  const formRef = useRef<HTMLFormElement>(null)

  // Vide le champ une fois le commentaire envoyé sans erreur.
  useEffect(() => {
    if (!pending && !state?.error) formRef.current?.reset()
  }, [pending, state])

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="feature_id" value={featureId} />
      <Textarea
        name="content"
        rows={3}
        placeholder="Écrire un commentaire…"
        required
      />
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Envoi…" : "Commenter"}
      </Button>
    </form>
  )
}
