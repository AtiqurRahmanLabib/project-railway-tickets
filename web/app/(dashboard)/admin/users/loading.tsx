export default function AdminUsersLoading() {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-6">
      <span className="sr-only">Loading users…</span>

      <div className="space-y-3">
        <div className="h-3 w-24 animate-pulse rounded bg-secondary" />
        <div className="h-8 w-40 max-w-full animate-pulse rounded bg-secondary" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded bg-secondary" />
      </div>

      <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px_auto]">
          <div className="space-y-2">
            <div className="h-3 w-28 animate-pulse rounded bg-secondary" />
            <div className="flex gap-2">
              <div className="h-10 flex-1 animate-pulse rounded bg-secondary" />
              <div className="h-10 w-24 animate-pulse rounded bg-secondary" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 w-12 animate-pulse rounded bg-secondary" />
            <div className="h-10 animate-pulse rounded bg-secondary" />
          </div>
          <div className="h-10 w-28 animate-pulse rounded bg-secondary lg:mt-7" />
        </div>
      </div>

      <div className="h-4 w-56 animate-pulse rounded bg-secondary" />

      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((row) => (
          <div
            key={row}
            className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
          >
            <div className="h-4 w-1/5 min-w-20 animate-pulse rounded bg-secondary" />
            <div className="hidden h-4 flex-1 animate-pulse rounded bg-secondary sm:block" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-secondary" />
            <div className="hidden h-8 w-28 animate-pulse rounded bg-secondary md:block" />
          </div>
        ))}
      </div>
    </div>
  )
}
