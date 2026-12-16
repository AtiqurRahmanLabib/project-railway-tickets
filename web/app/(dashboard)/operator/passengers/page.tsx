import { UserCheck } from "lucide-react"

import { EmptyState, ErrorState } from "@/components/dashboard/states"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"

type PassengerRow = {
  _id?: string
  status?: string
  [key: string]: unknown
}

export default async function OperatorPassengersPage() {
  const result = await apiGet<PassengerRow[]>("/api/v1/operator/passengers")

  return (
    <>
      <PageHeader
        overline="Operator dashboard"
        title="Passenger operations"
        description="Read-only operational view for passenger handling and manifests."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load passenger operations"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No passenger operations yet"
          description="Passenger manifests and operational records depend on the booking module, which has not been implemented yet."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Passenger operations</caption>
            <thead className="bg-secondary/70">
              <tr>
                <th scope="col" className="border-b border-border px-4 py-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                  Record
                </th>
                <th scope="col" className="border-b border-border px-4 py-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.data.map((row, index) => (
                <tr key={row._id ? String(row._id) : String(index)}>
                  <td className="px-4 py-3 font-mono text-xs">
                    {row._id ? String(row._id) : `Record ${index + 1}`}
                  </td>
                  <td className="px-4 py-3">{row.status ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
