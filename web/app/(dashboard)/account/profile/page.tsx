import { ErrorState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { InfoNote, PageHeader, Panel } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { Profile } from "@/lib/dashboard-types"
import { formatDate } from "@/lib/format"

export default async function AccountProfilePage() {
  const result = await apiGet<Profile>("/api/v1/me/profile")

  return (
    <>
      <PageHeader
        overline="Passenger dashboard"
        title="Profile"
        description="Account details for the signed-in passenger."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load your profile"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : (
        <div className="space-y-5">
          <Panel title="Account details" description="These values come from your account record.">
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  Full name
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">{result.data.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  Email address
                </dt>
                <dd className="mt-1 text-sm font-medium break-all text-foreground">
                  {result.data.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  Dashboard role
                </dt>
                <dd className="mt-1.5">
                  <StatusBadge status={result.data.role} />
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  Email verification
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {result.data.emailVerified ? "Verified" : "Not verified"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  Member since
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {formatDate(result.data.createdAt)}
                </dd>
              </div>
            </dl>
          </Panel>

          <InfoNote>
            Editing profile details, saved travellers, and session management are not available yet.
            Phone numbers are not stored on accounts in this build.
          </InfoNote>
        </div>
      )}
    </>
  )
}
