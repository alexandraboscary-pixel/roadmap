// Composant client : il gère l'état du formulaire (connexion vs inscription)
// et l'affichage des erreurs renvoyées par les Server Actions.
"use client"

import { useActionState, useState } from "react"
import { login, signup, type AuthResult } from "@/app/login/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function LoginForm({ confirm }: { confirm: boolean }) {
  // Bascule entre les deux modes du formulaire.
  const [mode, setMode] = useState<"login" | "signup">("login")
  const action = mode === "login" ? login : signup
  const [state, formAction, pending] = useActionState<AuthResult, FormData>(
    action,
    undefined
  )

  return (
    <form action={formAction} className="space-y-4">
      {confirm && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Vérifiez votre boîte mail pour confirmer votre inscription, puis
          connectez-vous.
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Mot de passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending
          ? "Chargement…"
          : mode === "login"
            ? "Se connecter"
            : "Créer mon compte"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {mode === "login" ? "Pas encore de compte ? " : "Déjà un compte ? "}
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {mode === "login" ? "S'inscrire" : "Se connecter"}
        </button>
      </p>
    </form>
  )
}
