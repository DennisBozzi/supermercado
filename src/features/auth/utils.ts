export function getInitials(name: string | null | undefined, fallback: string): string {
  const source = (name ?? "").trim() || fallback
  const parts = source.split(/[\s@]+/).filter(Boolean).slice(0, 2)
  const initials = parts.map((p) => p[0]?.toUpperCase() ?? "").join("")
  return initials || "?"
}
