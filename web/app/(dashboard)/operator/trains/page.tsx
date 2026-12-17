import { ErrorState } from "@/components/dashboard/states"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { TrainRow } from "@/lib/dashboard-types"

import { OperatorTrainsManager } from "./trains-manager"

export default async function OperatorTrainsPage() {
  const result = await apiGet<TrainRow[]>("/api/v1/operator/trains")

  return (
    <>
      <PageHeader
        overline="Operator dashboard"
        title="Assigned trains"
        description="View, edit, or delete trains you created and add new trains with route, schedule, fare, capacity, and status."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load trains"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : (
        <OperatorTrainsManager trains={result.data} />
      )}
    </>
  )
}
