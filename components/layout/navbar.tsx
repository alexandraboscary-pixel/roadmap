import Link from "next/link"
import { Map } from "lucide-react"
import { signOut } from "@/app/login/actions"
import { Button } from "@/components/ui/button"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import type { Profile } from "@/lib/auth"

// Construit les initiales affichées dans l'avatar à partir du profil.
function initials(profile: Profile): string {
  const first = profile.firstname?.[0] ?? ""
  const last = profile.lastname?.[0] ?? ""
  const fromName = (first + last).toUpperCase()
  return fromName || profile.email[0]?.toUpperCase() || "?"
}

export function Navbar({ profile }: { profile: Profile }) {
  const isAdmin = profile.role === "admin"

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Map className="size-5" />
          Roadmap
        </Link>

        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Tableau
          </Link>
          <Link href="/modules" className="hover:text-foreground">
            Modules
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {isAdmin && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              Admin
            </span>
          )}
          <Link href="/profile" className="flex items-center">
            <Avatar className="size-8">
              {profile.photo && <AvatarImage src={profile.photo} alt="" />}
              <AvatarFallback className="text-xs">
                {initials(profile)}
              </AvatarFallback>
            </Avatar>
          </Link>
          {/* La déconnexion passe par une Server Action. */}
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm">
              Déconnexion
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
