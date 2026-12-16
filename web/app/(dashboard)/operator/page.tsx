import Link from "next/link"

import { ErrorState } from "@/components/dashboard/states"
import { InfoNote, MetricCard, PageHeader, Panel } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { OperatorSummary } from "@/lib/dashboard-types"
import { formatDateTime } from "@/lib/format"

export default async function OperatorOverviewPage() {
  const result = await apiGet<OperatorSummary>("/api/v1/operator/summary")

  const header = (
    <PageHeader
      overline="Operator dashboard"
      title="Operations workspace"
      description="Read-only operational view of trains, schedules, bookings, and passenger operations."
      meta={result.ok ? <span>Updated {formatDateTime(result.data.generatedAt)}</span> : undefined}
    />
  )

  if (!result.ok) {
    return (
      <>
        {header}
        <ErrorState
          title="We could not load the operations summary"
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Trains"
          value={summary.trains}
          hint={freshness}
          href="/operator/trains"
          linkLabel="View trains"
        />
        <MetricCard
          label="Scheduled trains"
          value={summary.scheduledTrains}
          hint={`${freshness} · Status = scheduled`}
          href="/operator/schedules"
          linkLabel="View schedules"
        />
        <MetricCard
          label="Bookings"
          value={summary.bookings}
          hint={`${freshness} · Booking collection is not populated yet.`}
          href="/operator/bookings"
          linkLabel="View bookings"
        />
        <MetricCard
          label="Passengers"
          value={
            summary.passengers === null ? (
              <span className="font-heading text-lg leading-tight font-semibold text-muted-foreground">
                Data unavailable
              </span>
            ) : (
              summary.passengers
            )
          }
          hint={
            summary.passengers === null
              ? "Passenger counts require the booking module."
              : freshness
          }
          href="/operator/passengers"
          linkLabel="View passengers"
        />
      </div>

      <div className="mt-6">
        <Panel
          title="Quick actions"
          description="Jump to the operational lists available for the operator role."
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {[
              { href: "/operator/trains", label: "View assigned trains" },
              { href: "/operator/schedules", label: "View schedules" },
              { href: "/operator/bookings", label: "View bookings" },
              { href: "/operator/passengers", label: "View passenger operations" },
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
          Trip assignment is not configured yet, so train views show all network trains in read-only
          mode. Booking and passenger operations depend on the booking module, which is not implemented
          in this build.
        </InfoNote>
      </div>
    </>
  )
}
