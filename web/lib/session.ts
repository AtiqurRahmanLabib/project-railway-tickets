import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { normalizeRole, type Role } from "@/lib/roles"

export type SessionUser = {
  id: string
  name: string
  email: string
  role: Role
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return null
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    // The role comes from the server-side session/user record, never from
    // client input or query parameters.
    role: normalizeRole((session.user as { role?: unknown }).role),
  }
}
