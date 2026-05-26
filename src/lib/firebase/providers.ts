import { getFirebaseAuth } from "@/lib/firebase/app"

/** Reads the currently linked providers from the active Firebase user. */
export function getLinkedProviderIds(): string[] {
  const current = getFirebaseAuth().currentUser
  if (!current) return []
  return current.providerData.map((p) => p.providerId)
}

export function isGoogleLinked(): boolean {
  return getLinkedProviderIds().includes("google.com")
}
