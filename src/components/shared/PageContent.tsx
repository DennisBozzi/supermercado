import type { ReactNode } from "react"
import { useLocation } from "react-router-dom"

import { cn } from "@/lib/utils"

/**
 * Wraps a page's content. Applies the staggered fade-in entry animation, the
 * default max-width and padding. Pass `className` to override (e.g. narrower
 * max-width). Direct children are what gets staggered — return them as siblings
 * (no extra wrapping div) so each one fades in turn.
 *
 * The `key` on the inner div is bound to the URL so navigation between sibling
 * routes that share a page component (e.g. /settings/general ↔ /settings/billing)
 * still re-triggers the animation. Without it, React would reconcile in place
 * and the CSS animation wouldn't replay.
 */
export function PageContent({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const { pathname } = useLocation()
  return (
    <div
      key={pathname}
      className={cn(
        "stagger-fade-in mx-auto flex w-full max-w-screen-3xl flex-col gap-4 p-4 md:p-6",
        className,
      )}
    >
      {children}
    </div>
  )
}
