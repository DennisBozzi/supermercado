import { FirebaseError } from "firebase/app"
import {
  GoogleAuthProvider,
  isSignInWithEmailLink,
  linkWithPopup,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut as firebaseSignOut,
  unlink,
  type User,
} from "firebase/auth"

import { env } from "@/lib/env"
import { getFirebaseAuth } from "@/lib/firebase/app"

const EMAIL_FOR_SIGN_IN_KEY = "auth:emailForSignIn"

export async function getCurrentIdToken(forceRefresh = false): Promise<string | null> {
  const user = getFirebaseAuth().currentUser
  if (!user) return null
  return await user.getIdToken(forceRefresh)
}

export async function signInWithGooglePopup(): Promise<string> {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: "select_account" })
  const credential = await signInWithPopup(getFirebaseAuth(), provider)
  return await credential.user.getIdToken()
}

export async function sendMagicLink(email: string): Promise<void> {
  await sendSignInLinkToEmail(getFirebaseAuth(), email, {
    url: env.auth.magicLinkContinueUrl,
    handleCodeInApp: true,
  })
  // localStorage (not sessionStorage) because the link is clicked in a new tab.
  window.localStorage.setItem(EMAIL_FOR_SIGN_IN_KEY, email)
}

export function isMagicLinkCallback(href: string = window.location.href): boolean {
  return isSignInWithEmailLink(getFirebaseAuth(), href)
}

export function readPendingMagicLinkEmail(): string | null {
  return window.localStorage.getItem(EMAIL_FOR_SIGN_IN_KEY)
}

export function clearPendingMagicLinkEmail(): void {
  window.localStorage.removeItem(EMAIL_FOR_SIGN_IN_KEY)
}

export async function completeMagicLinkSignIn(
  email: string,
  href: string = window.location.href,
): Promise<string> {
  const credential = await signInWithEmailLink(getFirebaseAuth(), email, href)
  clearPendingMagicLinkEmail()
  return await credential.user.getIdToken()
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(getFirebaseAuth())
}

export function onFirebaseUserChanged(cb: (user: User | null) => void): () => void {
  return getFirebaseAuth().onAuthStateChanged(cb)
}

/** Thrown when the user picked a Google account whose e-mail doesn't match the current account. */
export class LinkEmailMismatchError extends Error {
  readonly expected: string | null
  readonly received: string | null
  constructor(expected: string | null, received: string | null) {
    super(
      `A conta Google deve usar o mesmo e-mail da sua conta atual${
        expected ? ` (${expected})` : ""
      }.`,
    )
    this.name = "LinkEmailMismatchError"
    this.expected = expected
    this.received = received
  }
}

export async function linkGoogleAccount(): Promise<string> {
  const auth = getFirebaseAuth()
  if (!auth.currentUser) throw new Error("Not authenticated.")
  const currentEmail = auth.currentUser.email
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: "select_account" })

  let credential
  try {
    credential = await linkWithPopup(auth.currentUser, provider)
  } catch (err) {
    throw translateLinkError(err)
  }

  // Find the Google provider info that was just attached. If its e-mail doesn't
  // match the current Firebase user's e-mail, undo the link immediately —
  // otherwise the user ends up with two different identities glued together,
  // which breaks every future sign-in attempt.
  const linked = credential.user.providerData.find((p) => p.providerId === "google.com")
  if (currentEmail && linked?.email && linked.email !== currentEmail) {
    await unlink(credential.user, "google.com").catch(() => {})
    throw new LinkEmailMismatchError(currentEmail, linked.email)
  }

  return await credential.user.getIdToken(true)
}

function translateLinkError(err: unknown): Error {
  if (!(err instanceof FirebaseError)) {
    return err instanceof Error ? err : new Error("Falha ao vincular Google.")
  }
  switch (err.code) {
    case "auth/credential-already-in-use":
    case "auth/email-already-in-use":
      return new Error(
        "Essa conta Google já está vinculada a outro usuário do Bozzis. Faça login com ela ou escolha outra conta.",
      )
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return new Error("Vinculação cancelada.")
    case "auth/popup-blocked":
      return new Error("O navegador bloqueou o popup. Permita popups e tente de novo.")
    case "auth/provider-already-linked":
      return new Error("Esta conta já tem uma conta Google vinculada.")
    case "auth/network-request-failed":
      return new Error("Falha de rede. Verifique sua conexão e tente de novo.")
    default:
      return new Error(`Falha ao vincular Google (${err.code}).`)
  }
}

export async function unlinkGoogleAccount(): Promise<string | null> {
  const auth = getFirebaseAuth()
  if (!auth.currentUser) throw new Error("Not authenticated.")
  await unlink(auth.currentUser, "google.com")
  return await auth.currentUser.getIdToken(true)
}
