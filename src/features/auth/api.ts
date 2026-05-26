import { apiClient } from "@/lib/api/client"

import type { AuthSessionResponse } from "@/features/auth/types"

export function signInWithGoogle(idToken: string, signal?: AbortSignal) {
  return apiClient.post<AuthSessionResponse>(
    "/auth/google",
    { idToken },
    { signal, auth: false },
  )
}

export function sendBackendMagicLink(
  email: string,
  continueUrl: string,
  signal?: AbortSignal,
) {
  return apiClient.post<{ sent: boolean }>(
    "/auth/magic-link/send",
    { email, continueUrl },
    { signal, auth: false },
  )
}

export function verifyMagicLink(idToken: string, signal?: AbortSignal) {
  return apiClient.post<AuthSessionResponse>(
    "/auth/magic-link/verify",
    { idToken },
    { signal, auth: false },
  )
}

export function restoreSession(idToken: string, signal?: AbortSignal) {
  return apiClient.post<AuthSessionResponse>(
    "/auth/session",
    { idToken },
    { signal, auth: false },
  )
}
