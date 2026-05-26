import { Navigate, Outlet, useLocation } from "react-router-dom"

import { LoadingScreen } from "@/components/shared/LoadingScreen"
import { useAuth } from "@/features/auth/useAuth"

export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === "initializing") return <LoadingScreen />
  if (status !== "authenticated") {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
