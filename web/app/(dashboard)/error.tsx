"use client"

import { useEffect } from "react"

import { Button } from "@/components/ui/button"

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Dashboard route error", error)
  }, [error])

  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 sm:p-8"
    >
      <h1 className="font-heading text-xl font-bold tracking-[-0.01em] text-foreground">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted-foreground">
        This dashboard page could not be loaded right now. No payment or booking state was changed.
      </p>
      <Button type="button" variant="outline" size="lg" className="mt-5 h-10 px-4" onClick={reset}>
        Try again
      </Button>
    </div>
  )
}
