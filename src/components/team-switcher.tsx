import { Link } from "react-router-dom"

import { FoxtailIcon } from "@/components/brand/FoxtailIcon"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

export function AppBrand({ planLabel }: { planLabel: string }) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" asChild tooltip="Bozzis">
          <Link to="/home">
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-white">
              <FoxtailIcon className="size-5 text-black" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">Bozzis</span>
              <span className="truncate text-xs">{planLabel}</span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
