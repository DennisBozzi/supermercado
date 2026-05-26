import { PageContent } from "@/components/shared/PageContent"

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <PageContent>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-muted-foreground">Esta página ainda não foi implementada.</p>
    </PageContent>
  )
}
