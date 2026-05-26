import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <h1 className="text-2xl font-bold">404</h1>
      <p className="text-sm text-muted-foreground">Página não encontrada.</p>
      <Button asChild variant="outline" size="sm">
        <Link to="/">Voltar ao início</Link>
      </Button>
    </div>
  )
}
