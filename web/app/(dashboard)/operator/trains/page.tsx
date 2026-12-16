import { TrainFront } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { InfoNote, PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { TrainRow } from "@/lib/dashboard-types"
import { formatDateTime } from "@/lib/format"

export default async function OperatorTrainsPage() {
  const result = await apiGet<TrainRow[]>("/api/v1/operator/trains")

  return (
    <>
      <PageHeader
        overline="Operator dashboard"
        title="Assigned trains"
        description="Read-only view of network trains available to the operator role."
      />

      <div className="mb-5">
        <InfoNote>
          Train assignments are not configured yet, so this list shows all network trains in read-only
          mode.
        </InfoNote>
      </div>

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
            caption="Assigned trains"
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
