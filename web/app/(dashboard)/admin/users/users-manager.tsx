"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  Search,
  UserCog,
  Users,
  X,
} from "lucide-react"

import { updateUserRole } from "./actions"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import { EmptyState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { UserPage, UserRow } from "@/lib/dashboard-types"
import { formatDate } from "@/lib/format"
import { isRole, ROLE_LABELS, ROLES, type Role } from "@/lib/roles"

type UsersQueryState = {
  q: string
  role: Role | ""
  page: number
}

function buildUsersHref(pathname: string, state: UsersQueryState) {
  const params = new URLSearchParams()
  const q = state.q.trim()
  if (q) params.set("q", q)
  if (state.role) params.set("role", state.role)
  if (state.page > 1) params.set("page", String(state.page))
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}

export function AdminUsersManager({
  users,
  query,
  currentUserId,
}: {
  users: UserPage
  query: UsersQueryState
  currentUserId: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isNavigating, startNavigation] = React.useTransition()
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const [selectedUser, setSelectedUser] = React.useState<UserRow | null>(null)
  const [nextRole, setNextRole] = React.useState<Role | "">("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [dialogError, setDialogError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 6000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const hasFilters = Boolean(query.q || query.role)
  const currentHref = buildUsersHref(pathname, query)

  function navigate(next: Partial<UsersQueryState>) {
    const nextState: UsersQueryState = {
      q: next.q ?? query.q,
      role: next.role ?? query.role,
      page: next.page ?? 1,
    }
    const href = buildUsersHref(pathname, nextState)
    if (href === currentHref) return
    startNavigation(() => router.push(href))
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const q = (searchInputRef.current?.value ?? "").trim().slice(0, 100)
    navigate({ q, page: 1 })
  }

  function handleRoleFilterChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value
    const q = (searchInputRef.current?.value ?? query.q).trim().slice(0, 100)
    navigate({
      q,
      role: isRole(value) ? value : "",
      page: 1,
    })
  }

  function clearFilters() {
    navigate({ q: "", role: "", page: 1 })
  }

  function openRoleDialog(user: UserRow) {
    setSelectedUser(user)
    setNextRole("")
    setDialogError(null)
    setNotice(null)
  }

  function closeRoleDialog() {
    if (isSubmitting) return
    setSelectedUser(null)
    setNextRole("")
    setDialogError(null)
  }

  function handleDialogOpenChange(open: boolean) {
    if (!open) {
      closeRoleDialog()
    }
  }

  async function handleConfirmRoleChange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedUser || !nextRole || isSubmitting) return

    const target = selectedUser
    const requestedRole = nextRole
    setIsSubmitting(true)
    setDialogError(null)

    try {
      const result = await updateUserRole({
        userId: target.id,
        role: requestedRole,
      })

      if (!result.ok) {
        setDialogError(result.error.detail)
        return
      }

      setSelectedUser(null)
      setNextRole("")
      setNotice(
        `${target.name} (${target.email}) is now ${ROLE_LABELS[requestedRole]}.`
      )
    } catch {
      setDialogError("The role could not be updated right now. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const start =
    users.total === 0 || users.items.length === 0
      ? 0
      : (users.page - 1) * users.pageSize + 1
  const end =
    users.total === 0 || users.items.length === 0
      ? 0
      : start + users.items.length - 1

  const isOutOfRange = users.total > 0 && users.items.length === 0
  let summary = "No users to show"
  if (users.total > 0 && users.items.length > 0) {
    summary = `Showing ${start}–${end} of ${users.total} ${
      users.total === 1 ? "user" : "users"
    }${hasFilters ? " matching your filters" : ""}`
  } else if (isOutOfRange) {
    summary = `No users on page ${users.page} of ${users.totalPages}`
  }

  const columns: DataTableColumn<UserRow>[] = [
    {
      header: "Name",
      cell: (row) => (
        <span className="font-medium">
          {row.name}
          {row.id === currentUserId && (
            <span className="ml-2 inline-flex rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
              You
            </span>
          )}
        </span>
      ),
    },
    {
      header: "Email",
      cell: (row) => <span className="break-all">{row.email}</span>,
    },
    {
      header: "Role",
      cell: (row) => <StatusBadge status={row.role} />,
    },
    {
      header: "Status",
      cell: (row) => (
        <StatusBadge status={row.emailVerified ? "verified" : "unverified"} />
      ),
    },
    {
      header: "Registration date",
      cell: (row) => formatDate(row.createdAt),
    },
    {
      header: "Actions",
      cell: (row) =>
        row.id === currentUserId ? (
          <span className="text-xs text-muted-foreground">Current account</span>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openRoleDialog(row)}
            aria-label={`Change role for ${row.name}`}
          >
            <UserCog aria-hidden="true" className="size-3.5" />
            Change role
          </Button>
        ),
    },
  ]

  return (
    <>
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/10 p-4 text-sm text-foreground"
        >
          <CircleCheck
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary"
          />
          <p className="min-w-0 flex-1 leading-relaxed">{notice}</p>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      )}

      <section
        aria-label="User search and filters"
        className="mb-5 rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px_auto] lg:items-end">
          <form onSubmit={handleSearchSubmit} role="search" className="space-y-1.5">
            <label
              htmlFor="user-email-search"
              className="block text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase"
            >
              Search by email
            </label>
            <div className="flex gap-2">
              <Input
                key={query.q}
                ref={searchInputRef}
                id="user-email-search"
                name="q"
                type="search"
                defaultValue={query.q}
                placeholder="name@example.com"
                autoComplete="off"
                maxLength={100}
                className="h-10 bg-background sm:text-sm"
              />
              <Button
                type="submit"
                size="lg"
                className="h-10 shrink-0 px-4"
                disabled={isNavigating}
              >
                <Search aria-hidden="true" className="size-4" />
                Search
              </Button>
            </div>
          </form>

          <div className="space-y-1.5">
            <label
              htmlFor="user-role-filter"
              className="block text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase"
            >
              Role
            </label>
            <select
              id="user-role-filter"
              value={query.role}
              onChange={handleRoleFilterChange}
              disabled={isNavigating}
              className="h-10 w-full rounded-[4px] border border-border bg-background px-3 text-base text-foreground transition-colors outline-none hover:border-input focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <option value="">All roles</option>
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center lg:pb-1">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="h-10 w-full px-3 sm:w-auto"
              onClick={clearFilters}
              disabled={!hasFilters || isNavigating}
            >
              Clear filters
            </Button>
          </div>
        </div>
      </section>

      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p
          className="flex items-center gap-2 text-sm text-muted-foreground"
          aria-live="polite"
        >
          {isNavigating && (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin text-primary"
            />
          )}
          {isNavigating ? "Updating users…" : summary}
        </p>
        {users.totalPages > 1 && !isOutOfRange && !isNavigating && (
          <p className="text-xs text-muted-foreground">
            Page {users.page} of {users.totalPages}
          </p>
        )}
      </div>

      <div
        aria-busy={isNavigating}
        className={
          isNavigating
            ? "pointer-events-none opacity-60 transition-opacity"
            : "transition-opacity"
        }
      >
        <DataTable
          caption="Registered users"
          rows={users.items}
          getRowKey={(row) => row.id}
          empty={
            isOutOfRange ? (
              <EmptyState
                icon={Users}
                title="No users on this page"
                description={`Page ${users.page} is beyond the last page of results.`}
                actionHref={buildUsersHref(pathname, {
                  ...query,
                  page: users.totalPages,
                })}
                actionLabel={
                  users.totalPages === 1
                    ? "Go to page 1"
                    : `Go to page ${users.totalPages}`
                }
              />
            ) : hasFilters ? (
              <EmptyState
                icon={Search}
                title="No users match your filters"
                description="Try a different email address or role, or clear the filters to see all registered users."
                actionHref="/admin/users"
                actionLabel="Clear filters"
              />
            ) : (
              <EmptyState
                icon={Users}
                title="No users found"
                description="Registered accounts will appear here once someone creates an account."
              />
            )
          }
          columns={columns}
        />
      </div>

      {users.totalPages > 1 && !isOutOfRange && (
        <nav
          aria-label="User list pagination"
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs text-muted-foreground">
            Page {users.page} of {users.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 flex-1 px-3 sm:flex-none"
              onClick={() => navigate({ page: Math.max(1, users.page - 1) })}
              disabled={isNavigating || users.page <= 1}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 flex-1 px-3 sm:flex-none"
              onClick={() =>
                navigate({ page: Math.min(users.totalPages, users.page + 1) })
              }
              disabled={isNavigating || users.page >= users.totalPages}
            >
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </nav>
      )}

      <Dialog
        open={selectedUser !== null}
        onOpenChange={handleDialogOpenChange}
      >
        <DialogContent
          showCloseButton={!isSubmitting}
          className="sm:max-w-md"
          aria-busy={isSubmitting}
        >
          <DialogHeader>
            <DialogTitle>Change user role</DialogTitle>
            <DialogDescription>
              Confirm the account and the new role. This change is recorded
              against the user and applies on their next request.
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <form onSubmit={handleConfirmRoleChange} className="space-y-4">
              <div className="rounded-lg border border-border bg-secondary/50 p-3">
                <p className="text-sm font-semibold text-foreground">
                  {selectedUser.name}
                </p>
                <p className="mt-0.5 text-sm break-all text-muted-foreground">
                  {selectedUser.email}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <StatusBadge status={selectedUser.role} />
                  <span aria-hidden="true" className="text-muted-foreground">
                    →
                  </span>
                  {nextRole ? (
                    <StatusBadge status={nextRole} />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      New role not selected
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="new-user-role"
                  className="block text-sm font-medium text-foreground"
                >
                  New role
                </label>
                <select
                  id="new-user-role"
                  name="role"
                  value={nextRole}
                  onChange={(event) =>
                    setNextRole(isRole(event.target.value) ? event.target.value : "")
                  }
                  disabled={isSubmitting}
                  required
                  className="h-11 w-full rounded-[4px] border border-border bg-card px-3 text-base text-foreground transition-colors outline-none hover:border-input focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="" disabled>
                    Select a new role
                  </option>
                  {ROLES.filter((role) => role !== selectedUser.role).map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                The affected user is signed out of active sessions. Their new
                role takes effect when they sign in again.
              </p>

              {dialogError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-foreground"
                >
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-destructive"
                  />
                  <p className="min-w-0 leading-relaxed">{dialogError}</p>
                </div>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={closeRoleDialog}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  disabled={!nextRole || isSubmitting}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                      Updating…
                    </>
                  ) : (
                    "Confirm role change"
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
