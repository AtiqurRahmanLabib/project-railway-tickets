"use server"

import { revalidatePath } from "next/cache"

import { apiPatch, type ApiFailure } from "@/lib/api"
import type { UserRow } from "@/lib/dashboard-types"
import { isRole } from "@/lib/roles"
import { getSessionUser } from "@/lib/session"

export type UpdateUserRoleResult =
  | { ok: true; user: UserRow }
  | { ok: false; error: ApiFailure }

function failure(status: number, code: string, detail: string): UpdateUserRoleResult {
  return { ok: false, error: { status, code, detail } }
}

/**
 * Server Action entry point for admin role changes. It independently verifies
 * the caller and validates the input before forwarding to the Express API,
 * which remains the authoritative authorization and validation boundary.
 */
export async function updateUserRole(input: {
  userId: string
  role: string
}): Promise<UpdateUserRoleResult> {
  const actor = await getSessionUser()
  if (!actor) {
    return failure(401, "UNAUTHENTICATED", "Sign in to continue.")
  }
  if (actor.role !== "admin") {
    return failure(403, "INSUFFICIENT_ROLE", "Your role does not permit this action.")
  }

  const userId = typeof input?.userId === "string" ? input.userId.trim() : ""
  const role = input?.role
  if (!userId || userId.length > 64 || !isRole(role)) {
    return failure(
      400,
      "VALIDATION_FAILED",
      "Select a valid user and role before confirming."
    )
  }

  if (userId === actor.id) {
    return failure(403, "SOD_VIOLATION", "You cannot change your own role.")
  }

  const result = await apiPatch<UserRow>(
    `/api/v1/admin/users/${encodeURIComponent(userId)}/role`,
    { role }
  )

  if (!result.ok) {
    return { ok: false, error: result.error }
  }

  revalidatePath("/admin/users")
  return { ok: true, user: result.data }
}
