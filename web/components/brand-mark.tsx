import { cn } from "@/lib/utils"

/**
 * The Railway Express route-line mark: a hairline track with three station dots.
 * Decorative only — the accessible name comes from the wordmark beside it.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 16"
      width="32"
      height="16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0 text-primary", className)}
    >
      <path
        d="M1.5 8h29"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="3" cy="8" r="2.5" fill="currentColor" />
      <circle cx="16" cy="8" r="1.75" fill="currentColor" opacity="0.45" />
      <circle cx="29" cy="8" r="2.5" fill="currentColor" />
    </svg>
  )
}
