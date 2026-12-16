import { TrainFront } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { TrainRow } from "@/lib/dashboard-types"
import { formatDateTime, formatMoney } from "@/lib/format"

export default async function AdminTrainsPage() {
  const result = await apiGet<TrainRow[]>("/api/v1/admin/trains")

  return (
    <>
      <PageHeader
        overline="Administration"
        title="Trains"
        description="Train records with route, schedule, fare, capacity, and status."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load trains"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-muted-foreground">
            {result.data.length} {result.data.length === 1 ? "train" : "trains"}
          </p>
          <DataTable
            caption="Trains"
            rows={result.data}
            getRowKey={(row) => String(row._id)}
            empty={
              <EmptyState
                icon={TrainFront}
                title="No trains yet"
                description="When trains are added to the network, they will appear here."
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
                header: "Fare",
                cell: (row) => (
                  <span className="tabular-nums">{formatMoney(row.fare)}</span>
                ),
              },
              {
                header: "Capacity",
                cell: (row) => (
                  <span className="tabular-nums">
                    {row.confirmedCount}/{row.capacity}
                  </span>
                ),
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
