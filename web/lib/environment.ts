/**
 * Environment label for dashboard top bars. The design system requires a
 * visible badge outside production; production renders no badge.
 */
export function getEnvironmentLabel(): string | null {
  if (process.env.NODE_ENV !== "production") {
    const configured = process.env.NEXT_PUBLIC_APP_ENV?.trim().toUpperCase()
    return configured || "LOCAL"
  }

  const configured = process.env.APP_ENV?.trim().toUpperCase()
  if (configured === "STAGING" || configured === "PREVIEW") {
    return configured
  }

  return null
}
