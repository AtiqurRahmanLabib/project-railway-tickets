export const ROLES = ["passenger", "admin", "operator"] as const

export type Role = (typeof ROLES)[number]

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

/** Legacy/missing roles default to the least-privileged dashboard. */
export function normalizeRole(value: unknown): Role {
  return isRole(value) ? value : "passenger"
}

export const ROLE_LABELS: Record<Role, string> = {
  passenger: "Passenger",
  admin: "Admin",
  operator: "Operator",
}

export function roleHome(role: Role): string {
  switch (role) {
    case "admin":
      return "/admin"
    case "operator":
      return "/operator"
    default:
      return "/account"
  }
}

/** Only allow same-origin relative paths as sign-in return targets. */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== "string") return null
  if (!value.startsWith("/") || value.startsWith("//")) return null
  return value
}
