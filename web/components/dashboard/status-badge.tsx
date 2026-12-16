export const STATUS_STYLES: Record<string, string> = {
  scheduled: "border-accent bg-accent text-accent-foreground",
  completed: "border-primary/25 bg-primary/10 text-primary",
  pending: "border-amber-500/50 bg-amber-500/15 text-foreground",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  cancelled: "border-destructive/30 bg-destructive/10 text-destructive",
  refunded: "border-border bg-secondary text-secondary-foreground",
  passenger: "border-border bg-secondary text-secondary-foreground",
  admin: "border-accent bg-accent text-accent-foreground",
  operator: "border-accent bg-accent text-accent-foreground",
  verified: "border-primary/25 bg-primary/10 text-primary",
  unverified: "border-amber-500/50 bg-amber-500/15 text-foreground",
}

export function StatusBadge({ status }: { status?: string | null }) {
  if (!status) {
    return (
      <span className="inline-flex rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
        Status unavailable
      </span>
    )
  }

  const known = STATUS_STYLES[status]
  if (!known) {
    return (
      <span
        title={status}
        className="inline-flex rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
      >
        Status unavailable
      </span>
    )
  }

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${known}`}
    >
      {status}
    </span>
  )
}
