import { Navbar } from "@/components/layout/navbar"
import { requireProfile } from "@/lib/auth"

// Layout des pages privées : on charge le profil (redirige vers /login si
// non connecté) et on affiche la navigation au-dessus du contenu.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await requireProfile()

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar profile={profile} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>
    </div>
  )
}
