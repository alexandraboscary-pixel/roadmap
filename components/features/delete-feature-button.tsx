// Composant client : bouton de suppression d'une feature. Client car il
// demande une confirmation et affiche une erreur si les droits manquent.
"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteFeature } from "@/app/(app)/features/actions"
import { Button } from "@/components/ui/button"

export function DeleteFeatureButton({ featureId }: { featureId: number }) {
  const [pending, startTransition] = useTransition()

  function onClick() {
    if (!confirm("Supprimer cette feature ? Cette action est définitive.")) return
    startTransition(async () => {
      // En cas de succès l'action redirige ; sinon elle renvoie une erreur.
      const result = await deleteFeature(featureId)
      if (result?.error) toast.error(result.error)
    })
  }

  return (
    <Button variant="destructive" size="sm" onClick={onClick} disabled={pending}>
      <Trash2 className="size-4" />
      {pending ? "Suppression…" : "Supprimer"}
    </Button>
  )
}
