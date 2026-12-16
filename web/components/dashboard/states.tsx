import Link from "next/link"
import { CircleAlert, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon?: LucideIcon
  title: string
  description: string
  actionHref?: string
  actionLabel?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/35 px-6 py-12 text-center">
      {Icon && (
        <span className="mb-4 flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      )}
      <h3 className="font-heading text-base font-semibold tracking-[-0.01em] text-foreground">
        {title}
      </h3>
      <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-muted-foreground">{description}</p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-5 h-10 px-4")}
        >
          {actionLabel}
        </Link>
      )}
    </div>
  )
}

export function ErrorState({
  title,
  detail,
  code,
}: {
  title: string
  detail: string
  code?: string
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5 sm:flex-row sm:items-start"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <CircleAlert aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0">
        <h2 className="font-heading text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{detail}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          {code ? `Reference: ${code}. ` : ""}Refresh the page to try again.
        </p>
      </div>
    </div>
  )
}

export function TableStatus({ status }: { status?: string | null }) {
  return <StatusBadge status={status} />
}

export function CellMuted({ children }: { children: ReactNode }) {
  return <span className="text-muted-foreground">{children}</span>
}
