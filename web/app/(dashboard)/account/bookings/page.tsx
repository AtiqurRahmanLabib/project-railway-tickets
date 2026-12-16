import { ClipboardList } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { BookingRow } from "@/lib/dashboard-types"
import { formatDate } from "@/lib/format"

export default async function AccountBookingsPage() {
  const result = await apiGet<BookingRow[]>("/api/v1/me/bookings")

  return (
    <>
      <PageHeader
        overline="Passenger dashboard"
        title="My bookings"
        description="Upcoming and past bookings linked to your account. Only your own bookings can appear here."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load your bookings"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No bookings yet"
          description="When you book a train, your journeys will appear here with their status and reference. Booking creation is not available in this build yet."
          actionHref="/trains"
          actionLabel="Explore trains"
        />
      ) : (
        <DataTable
          caption="Your bookings"
          rows={result.data}
          getRowKey={(row) => String(row._id)}
          empty={null}
          columns={[
            {
              header: "Booking reference",
              cell: (row) => <span className="font-mono text-xs">{String(row._id)}</span>,
            },
            {
              header: "Status",
              cell: (row) => (
                <StatusBadge status={typeof row.status === "string" ? row.status : undefined} />
              ),
            },
            {
              header: "Created",
              cell: (row) => formatDate(typeof row.createdAt === "string" ? row.createdAt : undefined),
            },
          ]}
        />
      )}
    </>
  )
}
