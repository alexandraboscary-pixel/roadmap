// Composant client : permet de changer le statut d'une feature directement
// depuis le tableau. Il doit être client car il réagit au choix de l'utilisateur
// et affiche un toast en cas d'erreur de droits.
"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { updateFeatureStatus } from "@/app/(app)/features/actions"
import { STATUSES } from "@/lib/constants"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function StatusSelect({
  featureId,
  status,
}: {
  featureId: number
  status: string
}) {
  const [pending, startTransition] = useTransition()

  function onChange(next: string | null) {
    if (!next) return
    startTransition(async () => {
      const result = await updateFeatureStatus(featureId, next)
      if (result?.error) toast.error(result.error)
    })
  }

  return (
    <Select value={status} onValueChange={onChange} disabled={pending}>
      <SelectTrigger size="sm" className="h-7 w-full text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((s) => (
          <SelectItem key={s.value} value={s.value} className="text-xs">
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
