import Link from "next/link"
import type { ReactNode } from "react"

export function PageHeader({
  overline,
  title,
  description,
  meta,
  action,
}: {
  overline?: string
  title: string
  description?: string
  meta?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
      <div className="min-w-0">
        {overline && (
          <p className="mb-1.5 text-xs font-semibold tracking-[0.1em] text-primary uppercase">
            {overline}
          </p>
        )}
        <h1 className="font-heading text-2xl leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {description}
          </p>
        )}
        {meta && <div className="mt-3 text-xs text-muted-foreground">{meta}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      aria-label={title}
      className={`rounded-xl border border-border bg-card p-4 sm:p-5 ${className ?? ""}`}
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-heading text-base font-semibold tracking-[-0.01em] text-card-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-1 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  )
}

export function MetricCard({
  label,
  value,
  hint,
  href,
  linkLabel,
}: {
  label: string
  value: ReactNode
  hint?: string
  href?: string
  linkLabel?: string
}) {
  const body = (
    <>
      <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 font-heading text-3xl leading-none font-bold tracking-[-0.02em] text-foreground tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      {href && linkLabel && (
        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-2 group-hover:underline">
          {linkLabel}
          <span aria-hidden="true">→</span>
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <Link
        href={href}
        className="group block rounded-xl border border-border bg-card p-4 transition-colors duration-150 outline-none hover:border-primary/40 hover:bg-secondary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-5"
      >
        {body}
      </Link>
    )
  }

  return <div className="rounded-xl border border-border bg-card p-4 sm:p-5">{body}</div>
}

export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-secondary/60 px-3.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
      {children}
    </div>
  )
}
