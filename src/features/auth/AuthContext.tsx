import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import {
  clearPendingMagicLinkEmail,
  completeMagicLinkSignIn,
  onFirebaseUserChanged,
  readPendingMagicLinkEmail,
  sendMagicLink as firebaseSendMagicLink,
  signInWithGooglePopup,
  signOut as firebaseSignOut,
} from "@/lib/firebase/auth"
import {
  restoreSession,
  signInWithGoogle,
  verifyMagicLink,
} from "@/features/auth/api"
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from "@/features/auth/auth-context"
import type { UserResponse } from "@/features/auth/types"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("initializing")
  const [user, setUser] = useState<UserResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const initialHandledRef = useRef(false)

  const clearError = useCallback(() => setError(null), [])

  const handleAuthFailure = useCallback((message: string) => {
    setError(message)
    setUser(null)
    setStatus("anonymous")
  }, [])

  const doSignInWithGoogle = useCallback(async () => {
    try {
      clearError()
      const idToken = await signInWithGooglePopup()
      const session = await signInWithGoogle(idToken)
      setUser(session.user)
      setStatus("authenticated")
    } catch (err) {
      handleAuthFailure(
        err instanceof Error ? err.message : "Falha ao autenticar com Google.",
      )
    }
  }, [clearError, handleAuthFailure])

  const doSendMagicLink = useCallback(
    async (email: string) => {
      try {
        clearError()
        await firebaseSendMagicLink(email)
      } catch (err) {
        handleAuthFailure(
          err instanceof Error ? err.message : "Falha ao enviar magic link.",
        )
        throw err
      }
    },
    [clearError, handleAuthFailure],
  )

  const doConsumeMagicLink = useCallback(
    async (email?: string) => {
      try {
        clearError()
        const resolvedEmail = email ?? readPendingMagicLinkEmail()
        if (!resolvedEmail) {
          throw new Error(
            "E-mail não encontrado. Confirme o e-mail usado para receber o link.",
          )
        }
        const idToken = await completeMagicLinkSignIn(resolvedEmail)
        const session = await verifyMagicLink(idToken)
        setUser(session.user)
        setStatus("authenticated")
      } catch (err) {
        clearPendingMagicLinkEmail()
        handleAuthFailure(
          err instanceof Error ? err.message : "Falha ao validar magic link.",
        )
        throw err
      }
    },
    [clearError, handleAuthFailure],
  )

  const doSignOut = useCallback(async () => {
    await firebaseSignOut()
    setUser(null)
    setStatus("anonymous")
  }, [])

  useEffect(() => {
    return onFirebaseUserChanged(async (firebaseUser) => {
      // The first event after app boot is the session restore opportunity:
      // Firebase already loaded the cached user from IndexedDB.
      if (!initialHandledRef.current) {
        initialHandledRef.current = true

        const onAuthCallbackPath = window.location.pathname.startsWith("/auth/")
        if (!firebaseUser || onAuthCallbackPath) {
          setStatus("anonymous")
          return
        }

        try {
          const idToken = await firebaseUser.getIdToken()
          const session = await restoreSession(idToken)
          setUser(session.user)
          setStatus("authenticated")
        } catch {
          await firebaseSignOut().catch(() => {})
          setUser(null)
          setStatus("anonymous")
        }
        return
      }

      // Subsequent events (popup login, sign-out from another tab, etc.):
      // only react to the user disappearing — explicit login handlers set
      // state themselves on success.
      if (!firebaseUser) {
        setUser(null)
        setStatus("anonymous")
      }
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      error,
      signInWithGoogle: doSignInWithGoogle,
      sendMagicLink: doSendMagicLink,
      signOut: doSignOut,
      consumeMagicLink: doConsumeMagicLink,
      clearError,
    }),
    [
      status,
      user,
      error,
      doSignInWithGoogle,
      doSendMagicLink,
      doSignOut,
      doConsumeMagicLink,
      clearError,
    ],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
