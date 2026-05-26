import { Fragment } from "react"
import { Link, useMatches, type UIMatch } from "react-router-dom"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

export type BreadcrumbCrumb = { label: string; to?: string }

export type RouteHandle = {
  /**
   * Either a static string or an array of crumbs. Use array when one route should
   * produce multiple levels (e.g., "Settings > Billing" from a single deep route).
   */
  breadcrumb?: string | BreadcrumbCrumb[] | ((match: UIMatch) => string | BreadcrumbCrumb[])
}

function isHandle(value: unknown): value is RouteHandle {
  return typeof value === "object" && value !== null && "breadcrumb" in value
}

function resolveCrumbs(match: UIMatch): BreadcrumbCrumb[] {
  if (!isHandle(match.handle) || !match.handle.breadcrumb) return []
  const value =
    typeof match.handle.breadcrumb === "function"
      ? match.handle.breadcrumb(match)
      : match.handle.breadcrumb
  const items = typeof value === "string" ? [{ label: value }] : value
  return items.map((item, index, all) => ({
    label: item.label,
    to: item.to ?? (index === all.length - 1 ? match.pathname : undefined),
  }))
}

export function AppBreadcrumb() {
  const matches = useMatches()
  const crumbs = matches.flatMap(resolveCrumbs)

  if (crumbs.length === 0) return null

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <Fragment key={`${crumb.label}-${index}`}>
              <BreadcrumbItem>
                {isLast || !crumb.to ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link to={crumb.to}>{crumb.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {isLast ? null : <BreadcrumbSeparator />}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
