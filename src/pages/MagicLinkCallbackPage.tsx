import { useEffect, useRef, useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"

import { LoadingScreen } from "@/components/shared/LoadingScreen"
import { useAuth } from "@/features/auth/useAuth"

export function MagicLinkCallbackPage() {
  const { status, consumeMagicLink } = useAuth()
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    if (status === "initializing") return
    if (status === "authenticated") return
    startedRef.current = true

    consumeMagicLink()
      .then(() => navigate("/home", { replace: true }))
      .catch(() => setFailed(true))
  }, [status, consumeMagicLink, navigate])

  if (failed) return <Navigate to="/" replace />
  if (status === "authenticated") return <Navigate to="/home" replace />
  return <LoadingScreen label="Validando link..." />
}
