import { CalendarClock } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { ScheduleRow } from "@/lib/dashboard-types"
import { formatDateTime } from "@/lib/format"

export default async function OperatorSchedulesPage() {
  const result = await apiGet<ScheduleRow[]>("/api/v1/operator/schedules")

  return (
    <>
      <PageHeader
        overline="Operator dashboard"
        title="Schedules"
        description="Departure and arrival times shown in each train's station-local timezone."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load schedules"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-muted-foreground">
            {result.data.length} {result.data.length === 1 ? "schedule" : "schedules"}
          </p>
          <DataTable
            caption="Train schedules"
            rows={result.data}
            getRowKey={(row) => String(row._id)}
            empty={
              <EmptyState
                icon={CalendarClock}
                title="No schedules published"
                description="When schedules are added to the network, they will appear here."
              />
            }
            columns={[
              {
                header: "Train",
                cell: (row) => (
                  <span>
                    <span className="font-medium">{row.name}</span>
                    <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                      {row.trainNumber}
                    </span>
                  </span>
                ),
              },
              {
                header: "Route",
                cell: (row) => (
                  <span className="font-mono text-xs">
                    {row.originStationId} → {row.destinationStationId}
                  </span>
                ),
              },
              {
                header: "Departure",
                cell: (row) => formatDateTime(row.departureTime, row.timezone),
              },
              {
                header: "Arrival",
                cell: (row) => formatDateTime(row.arrivalTime, row.timezone),
              },
              {
                header: "Timezone",
                cell: (row) => <span className="text-xs text-muted-foreground">{row.timezone}</span>,
              },
              {
                header: "Status",
                cell: (row) => <StatusBadge status={row.status} />,
              },
            ]}
          />
        </>
      )}
    </>
  )
}
