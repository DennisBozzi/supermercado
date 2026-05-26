/**
 * Maps the user's roles to a plan label displayed in the sidebar header.
 *
 * Current rules (kept in one place so they're easy to revisit when billing arrives):
 *   - role 0 (Admin)  → "Admin"
 *   - exactly [1] (User)  → "Free"
 *   - anything else  → "Premium"
 */
export function resolvePlanLabel(roles: readonly number[]): string {
  if (roles.includes(0)) return "Admin"
  if (roles.length === 1 && roles[0] === 1) return "Free"
  return "Premium"
}
