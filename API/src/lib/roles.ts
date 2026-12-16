export const ROLES = ["passenger", "admin", "operator"] as const

export type Role = (typeof ROLES)[number]

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

export function normalizeRole(value: unknown): Role {
  return isRole(value) ? value : "passenger"
}
