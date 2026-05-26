type NameSource = {
  name: string | null
  displayName: string | null
  email: string
}

/**
 * Resolves the display name we should show, with priority:
 *   1. user.name saved in our DB.
 *   2. user.displayName from the OAuth provider (Google profile name on first sign-in).
 *   3. As last resort, the local part of the e-mail ("dennis@x" → "dennis").
 */
export function resolveName(user: NameSource): string {
  if (user.name && user.name.trim()) return user.name.trim()
  if (user.displayName && user.displayName.trim()) return user.displayName.trim()
  return user.email.split("@")[0] || user.email
}
