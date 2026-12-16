export function DashboardLoadingState() {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-6">
      <span className="sr-only">Loading dashboard…</span>
      <div className="space-y-3">
        <div className="h-3 w-28 animate-pulse rounded bg-secondary" />
        <div className="h-8 w-64 max-w-full animate-pulse rounded bg-secondary" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-secondary" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-32 animate-pulse rounded-xl border border-border bg-card" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
    </div>
  )
}
