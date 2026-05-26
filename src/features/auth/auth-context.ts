import { createContext } from "react"

import type { UserResponse } from "@/features/auth/types"

export type AuthStatus = "initializing" | "anonymous" | "authenticated"

export type AuthContextValue = {
  status: AuthStatus
  user: UserResponse | null
  error: string | null
  signInWithGoogle: () => Promise<void>
  sendMagicLink: (email: string) => Promise<void>
  signOut: () => Promise<void>
  /** Manually consume a magic-link URL (email is required if not in sessionStorage). */
  consumeMagicLink: (email?: string) => Promise<void>
  clearError: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
