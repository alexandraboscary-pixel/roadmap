import { Map } from "lucide-react"
import { LoginForm } from "@/components/auth/login-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// Page de connexion / inscription. Publique (voir le middleware).
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ confirm?: string }>
}) {
  const { confirm } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Map className="size-5" />
          </div>
          <CardTitle className="text-xl">Roadmap</CardTitle>
          <CardDescription>
            Connectez-vous pour suivre la roadmap produit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm confirm={confirm === "1"} />
        </CardContent>
      </Card>
    </main>
  )
}
