import { PageContent } from "@/components/shared/PageContent"
import { useAuth } from "@/features/auth/useAuth"

export function HomePage() {
  const { user } = useAuth()
  return (
    <PageContent>
      <h1 className="text-2xl font-bold">Olá, {user?.displayName || user?.email}</h1>
      <p className="text-sm text-muted-foreground">
        Bem-vindo ao Bozzis. Use o menu lateral pra navegar.
      </p>
    </PageContent>
  )
}
