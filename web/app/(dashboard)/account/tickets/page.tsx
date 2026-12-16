import { Ticket } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import { formatDate } from "@/lib/format"

type TicketRow = {
  _id: string
  bookingId?: string
  status?: string
  createdAt?: string
}

export default async function AccountTicketsPage() {
  const result = await apiGet<TicketRow[]>("/api/v1/me/tickets")

  return (
    <>
      <PageHeader
        overline="Passenger dashboard"
        title="Tickets"
        description="Tickets issued for bookings that belong to your account."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load your tickets"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets yet"
          description="Tickets appear here after a booking is confirmed and issued. Ticket issuance is not available in this build yet."
          actionHref="/account/bookings"
          actionLabel="View bookings"
        />
      ) : (
        <DataTable
          caption="Your tickets"
          rows={result.data}
          getRowKey={(row) => String(row._id)}
          empty={null}
          columns={[
            {
              header: "Ticket reference",
              cell: (row) => <span className="font-mono text-xs">{String(row._id)}</span>,
            },
            {
              header: "Booking",
              cell: (row) => (row.bookingId ? <span className="font-mono text-xs">{row.bookingId}</span> : "—"),
            },
            {
              header: "Status",
              cell: (row) => <StatusBadge status={row.status} />,
            },
            {
              header: "Issued",
              cell: (row) => formatDate(row.createdAt),
            },
          ]}
        />
      )}
    </>
  )
}
