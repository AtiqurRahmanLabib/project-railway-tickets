import { redirect } from "next/navigation"

import { roleHome, type Role } from "@/lib/roles"
import { getSessionUser, type SessionUser } from "@/lib/session"

/**
 * Server-side guard for dashboard layouts. This is UX-level protection only;
 * the Express API independently verifies the session and role on every call.
 */
export async function requireDashboardRole(role: Role, nextPath: string): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) {
    redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`)
  }
  if (user.role !== role) {
    redirect(roleHome(user.role))
  }
  return user
}
