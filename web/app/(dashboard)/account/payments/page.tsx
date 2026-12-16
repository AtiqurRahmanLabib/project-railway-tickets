import { CreditCard } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { PaymentRow } from "@/lib/dashboard-types"
import { formatDateTime, formatMoney } from "@/lib/format"

export default async function AccountPaymentsPage() {
  const result = await apiGet<PaymentRow[]>("/api/v1/me/payments")

  return (
    <>
      <PageHeader
        overline="Passenger dashboard"
        title="Payments"
        description="Payments linked to your own bookings. Provider reference IDs are never shown in the dashboard."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load your payments"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="Payments will appear here once a payment is made against one of your bookings. Booking and payment flows are not available in this build yet."
          actionHref="/account/bookings"
          actionLabel="View bookings"
        />
      ) : (
        <DataTable
          caption="Your payments"
          rows={result.data}
          getRowKey={(row) => String(row._id)}
          empty={null}
          columns={[
            {
              header: "Payment",
              cell: (row) => <span className="font-mono text-xs">{String(row._id)}</span>,
            },
            {
              header: "Booking",
              cell: (row) => <span className="font-mono text-xs">{row.bookingId}</span>,
            },
            {
              header: "Provider",
              cell: (row) => <span className="capitalize">{row.provider}</span>,
            },
            {
              header: "Amount",
              cell: (row) => (
                <span className="font-medium tabular-nums">{formatMoney(row.amount)}</span>
              ),
            },
            {
              header: "Status",
              cell: (row) => <StatusBadge status={row.status} />,
            },
            {
              header: "Date",
              cell: (row) => formatDateTime(row.receivedAt ?? row.createdAt),
            },
          ]}
        />
      )}
    </>
  )
}
