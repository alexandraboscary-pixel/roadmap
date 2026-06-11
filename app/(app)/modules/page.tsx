import { requireProfile, isAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { ModuleForm } from "@/components/modules/module-form"

export default async function ModulesPage() {
  const profile = await requireProfile()
  const supabase = await createClient()

  const { data: modules } = await supabase
    .from("modules")
    .select("id, name, color")
    .order("name", { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Modules</h1>
        <p className="text-muted-foreground mt-1">
          Organisez vos features par thématique.
        </p>
      </div>

      {isAdmin(profile) && (
        <div className="border rounded-lg p-4 bg-muted/50">
          <h2 className="font-semibold mb-4">Créer un module</h2>
          <ModuleForm />
        </div>
      )}

      {!isAdmin(profile) && (
        <p className="text-sm text-muted-foreground">
          Seuls les administrateurs peuvent gérer les modules.
        </p>
      )}

      {modules && modules.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((module) => (
            <Card key={module.id}>
              <CardContent className="flex items-center gap-3 pt-4">
                {/* Seul cas de style inline toléré : couleur dynamique provenant de la base */}
                <div
                  className="w-6 h-6 rounded-md shrink-0"
                  style={{ backgroundColor: module.color ?? "#94a3b8" }}
                />
                <span className="font-medium text-sm">{module.name}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">
          Aucun module pour le moment.
        </p>
      )}
    </div>
  )
}
