import { requireProfile } from "@/lib/auth"
import { initials } from "@/lib/format"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { ProfileForm } from "@/components/profile/profile-form"

export default async function ProfilePage() {
  const profile = await requireProfile()

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Mon profil</h1>
        <p className="text-muted-foreground mt-1">
          Gérez vos informations personnelles.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Avatar size="lg">
          <AvatarImage src={profile.photo ?? undefined} alt={profile.firstname || "Profil"} />
          <AvatarFallback>{initials(profile)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <h2 className="font-semibold">
            {[profile.firstname, profile.lastname].filter(Boolean).join(" ") || profile.email}
          </h2>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
        </div>
      </div>

      <ProfileForm profile={profile} />
    </div>
  )
}
