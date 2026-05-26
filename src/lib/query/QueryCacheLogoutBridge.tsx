import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef } from "react"

import { useAuth } from "@/features/auth/useAuth"

/**
 * Drops the entire React Query cache when the user logs out, so a different
 * account can't see the previous user's cached responses.
 */
export function QueryCacheLogoutBridge() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const previousUserIdRef = useRef<string | null>(user?.id ?? null)

  useEffect(() => {
    const previous = previousUserIdRef.current
    const current = user?.id ?? null
    if (previous && previous !== current) {
      queryClient.clear()
    }
    previousUserIdRef.current = current
  }, [user, queryClient])

  return null
}
