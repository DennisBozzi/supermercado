import {
  BookOpenIcon,
  FolderIcon,
  MapIcon,
  Settings2Icon,
  TerminalSquareIcon,
} from "lucide-react"
import { type ComponentProps } from "react"

import { NavMain, type NavMainItem } from "@/components/nav-main"
import { NavProjects, type NavProjectsItem } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { AppBrand } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { resolvePlanLabel } from "@/features/auth/plan-label"
import { useAuth } from "@/features/auth/useAuth"
import { useMe } from "@/features/users/hooks/useMe"
import { resolveName } from "@/features/users/name"

const navMain: NavMainItem[] = [
  { title: "Início", to: "/home", icon: TerminalSquareIcon },
  { title: "Documentação", to: "/docs", icon: BookOpenIcon },
  {
    title: "Configurações",
    to: "/settings",
    icon: Settings2Icon,
    children: [
      { title: "Geral", to: "/settings/general" },
      { title: "Faturamento", to: "/settings/billing" },
    ],
  },
]

const navProjects: NavProjectsItem[] = [
  { name: "Projeto exemplo", to: "/projects/example", icon: FolderIcon },
  { name: "Outro projeto", to: "/projects/another", icon: MapIcon },
]

export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  const { user: authUser } = useAuth()
  const me = useMe()
  // useMe is the source of truth for live profile data (photo, name, …).
  // authUser is the initial value from the sign-in response — used as fallback
  // while useMe is fetching so the sidebar never blanks out.
  const user = me.data ?? authUser
  const planLabel = resolvePlanLabel(user?.roles ?? [])

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader className="rounded-6xl">
        <AppBrand planLabel={planLabel} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavProjects projects={navProjects} />
      </SidebarContent>
      <SidebarFooter>
        {user ? (
          <NavUser
            user={{
              name: resolveName(user),
              email: user.email,
              photoUrl: user.photoUrl,
            }}
          />
        ) : null}
      </SidebarFooter>
    </Sidebar>
  )
}
