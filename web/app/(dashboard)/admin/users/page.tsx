import { ErrorState } from "@/components/dashboard/states"
import { PageHeader } from "@/components/dashboard/ui"
import { apiGet } from "@/lib/api"
import type { UserPage } from "@/lib/dashboard-types"
import { isRole } from "@/lib/roles"
import { getSessionUser } from "@/lib/session"

import { AdminUsersManager } from "./users-manager"

const PAGE_SIZE = 25

type SearchParams = Record<string, string | string[] | undefined>

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function parsePage(value: string | undefined): number {
  if (!value || !/^[1-9]\d*$/.test(value)) return 1
  const page = Number(value)
  return Number.isSafeInteger(page) ? page : 1
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const rawQ = firstParam(params.q)
  const q = rawQ?.trim() ?? ""
  const rawRole = firstParam(params.role)
  const role = rawRole && isRole(rawRole) ? rawRole : ""
  const page = parsePage(firstParam(params.page))

  const apiParams = new URLSearchParams()
  if (q) apiParams.set("q", q)
  if (role) apiParams.set("role", role)
  apiParams.set("page", String(page))
  apiParams.set("pageSize", String(PAGE_SIZE))

  const [result, sessionUser] = await Promise.all([
    apiGet<UserPage>(`/api/v1/admin/users?${apiParams.toString()}`),
    getSessionUser(),
  ])

  return (
    <>
      <PageHeader
        overline="Administration"
        title="Users"
        description="Search and filter registered accounts, then change roles with confirmation. Only administrators can change roles, and the API enforces every rule."
      />

      {!result.ok ? (
        <ErrorState
          title="We could not load users"
          detail={result.error.detail}
          code={result.error.code}
        />
      ) : (
        <AdminUsersManager
          users={result.data}
          query={{ q, role, page }}
          currentUserId={sessionUser?.id ?? ""}
        />
      )}
    </>
  )
}
