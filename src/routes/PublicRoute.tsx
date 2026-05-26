import { Navigate, Outlet } from "react-router-dom"

import { LoadingScreen } from "@/components/shared/LoadingScreen"
import { useAuth } from "@/features/auth/useAuth"

export function PublicRoute() {
  const { status } = useAuth()

  if (status === "initializing") return <LoadingScreen />
  if (status === "authenticated") return <Navigate to="/home" replace />
  return <Outlet />
}
