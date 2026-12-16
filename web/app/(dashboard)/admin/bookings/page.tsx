import { ClipboardList } from "lucide-react"

import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { BookingRow } from "@/lib/dashboard-types"

export default async function AdminBookingsPage() {
  const result = await apiGet<BookingRow[]>("/api/v1/admin/bookings")

  return (
    <>
      <PageHeader
        overline="Administration"
        title="Bookings"
        description="All bookings across the network."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load bookings"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No bookings to show"
          description="The booking module has not been implemented yet, so there are no booking records to list. This page will populate once bookings exist."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">All bookings</caption>
            <thead className="bg-secondary/70">
              <tr>
                <th scope="col" className="border-b border-border px-4 py-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                  Booking reference
                </th>
                <th scope="col" className="border-b border-border px-4 py-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.data.map((row) => (
                <tr key={String(row._id)}>
                  <td className="px-4 py-3 font-mono text-xs">{String(row._id)}</td>
                  <td className="px-4 py-3">{typeof row.status === "string" ? row.status : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
