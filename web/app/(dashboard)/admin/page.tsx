import Link from "next/link"
import { CircleAlert } from "lucide-react"

import { ErrorState } from "@/components/dashboard/states"
import { InfoNote, MetricCard, PageHeader, Panel } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { AdminSummary } from "@/lib/dashboard-types"
import { formatDateTime, formatMoney } from "@/lib/format"

export default async function AdminOverviewPage() {
  const result = await apiGet<AdminSummary>("/api/v1/admin/summary")

  const header = (
    <PageHeader
      overline="Administration"
      title="Operations overview"
      description="Live counts from the Railway Express database. Every number states when it was generated and links to its list."
      meta={
        result.ok ? (
          <span>Updated {formatDateTime(result.data.generatedAt)}</span>
        ) : undefined
      }
    />
  )

  if (!result.ok) {
    return (
      <>
        {header}
        <ErrorState
          title="We could not load the operations overview"
          detail={result.error.detail}
          code={result.error.code}
        />
      </>
    )
  }

  const summary = result.data
  const freshness = `Updated ${formatDateTime(summary.generatedAt)}`

  return (
    <>
      {header}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Users"
          value={summary.users}
          hint={freshness}
          href="/admin/users"
          linkLabel="View users"
        />
        <MetricCard
          label="Trains"
          value={summary.trains}
          hint={freshness}
          href="/admin/trains"
          linkLabel="View trains"
        />
        <MetricCard
          label="Bookings"
          value={summary.bookings}
          hint={`${freshness} · Booking collection is not populated yet.`}
          href="/admin/bookings"
          linkLabel="View bookings"
        />
        <MetricCard
          label="Payments"
          value={summary.payments}
          hint={freshness}
          href="/admin/payments"
          linkLabel="View payments"
        />
        <MetricCard
          label="Failed payments"
          value={summary.failedPayments}
          hint={`${freshness} · Status = failed`}
          href="/admin/payments"
          linkLabel="Review payments"
        />
        <MetricCard
          label="Completed payment total"
          value={formatMoney({
            amountMinor: summary.completedPaymentsMinor,
            currency: summary.currency,
          })}
          hint={`${freshness} · Status = completed`}
          href="/admin/payments"
          linkLabel="View payments"
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel
          title="Needs attention"
          description="Items that may require an administrator to act."
        >
          {summary.failedPayments > 0 ? (
            <Link
              href="/admin/payments"
              className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 transition-colors duration-150 outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
              <span>
                <span className="block text-sm font-semibold text-foreground">
                  {summary.failedPayments} failed {summary.failedPayments === 1 ? "payment" : "payments"}
                </span>
                <span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">
                  Open the payments list to inspect the recorded status.
                </span>
              </span>
            </Link>
          ) : (
            <p className="rounded-lg border border-border bg-secondary/50 px-4 py-5 text-sm text-muted-foreground">
              Nothing needs attention today.
            </p>
          )}
        </Panel>

        <Panel
          title="Quick actions"
          description="Jump directly to the lists that back each metric."
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {[
              { href: "/admin/users", label: "View users" },
              { href: "/admin/trains", label: "View trains" },
              { href: "/admin/bookings", label: "View bookings" },
              { href: "/admin/payments", label: "View payments" },
            ].map((action) => (
              <li key={action.href}>
                <Link
                  href={action.href}
                  className="flex min-h-10 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-150 outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {action.label}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6">
        <InfoNote>
          Refunds, audit trail, support console, reports, and configuration modules are not implemented
          in this build, so no metrics are shown for them.
        </InfoNote>
      </div>
    </>
  )
}
