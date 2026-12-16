import { CreditCard } from "lucide-react"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { PaymentRow } from "@/lib/dashboard-types"
import { formatDateTime, formatMoney } from "@/lib/format"

export default async function AdminPaymentsPage() {
  const result = await apiGet<PaymentRow[]>("/api/v1/admin/payments")

  return (
    <>
      <PageHeader
        overline="Administration"
        title="Payments"
        description="Payment records across the network. Provider reference IDs are omitted from dashboard responses."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load payments"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-muted-foreground">
            {result.data.length} {result.data.length === 1 ? "payment" : "payments"}
          </p>
          <DataTable
            caption="Payments"
            rows={result.data}
            getRowKey={(row) => String(row._id)}
            empty={
              <EmptyState
                icon={CreditCard}
                title="No payments recorded"
                description="When passengers initiate payments, they will appear here."
              />
            }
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
                header: "Recorded",
                cell: (row) => formatDateTime(row.receivedAt ?? row.createdAt),
              },
            ]}
          />
        </>
      )}
    </>
  )
}
