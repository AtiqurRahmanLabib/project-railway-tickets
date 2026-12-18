import type { Metadata } from "next"
import Link from "next/link"

import { SearchForm, type SearchFormDefaults } from "@/components/search-form"
import { apiGet } from "@/lib/api"
import type { TrainRow } from "@/lib/dashboard-types"

export const metadata: Metadata = {
  title: "Search trips",
}

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function normaliseDate(value: string | undefined) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ""
}

function normalisePassengers(value: string | undefined) {
  return value && /^\d+$/.test(value) && Number(value) >= 1 ? value : "1"
}

/**
 * P-02 search results — search form and total train count.
 *
 * All trains are loaded from the public API without applying the search
 * filters. The timetable rows, filters, loading/empty/error/partial states and
 * API search integration are not implemented yet.
 */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams

  const defaults: SearchFormDefaults = {
    from: first(params.from) ?? "",
    to: first(params.to) ?? "",
    date: normaliseDate(first(params.date)),
    passengers: normalisePassengers(first(params.passengers)),
  }

  const trainsResult = await apiGet<TrainRow[]>("/api/v1/trains")

  const retryParams = new URLSearchParams()
  if (defaults.from) retryParams.set("from", defaults.from)
  if (defaults.to) retryParams.set("to", defaults.to)
  if (defaults.date) retryParams.set("date", defaults.date)
  if (defaults.passengers) retryParams.set("passengers", defaults.passengers)
  const retryQuery = retryParams.toString()
  const retryHref = retryQuery ? `/search?${retryQuery}` : "/search"

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:px-8 lg:pt-12 xl:px-10">
      <header className="max-w-[60ch]">
        <h1 className="font-heading text-[1.875rem] leading-9 font-bold tracking-[-0.02em] text-foreground">
          Search trips
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">
          Choose a route, date and passengers, then search services.
        </p>
      </header>

      <div className="mt-6 sm:mt-8">
        <SearchForm defaults={defaults} />
      </div>

      <section
        aria-labelledby="total-trains-heading"
        className="mt-8 border-t border-border pt-4"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="total-trains-heading"
            className="font-heading text-xl leading-[1.625rem] font-semibold text-foreground"
          >
            Total trains
          </h2>
          {trainsResult.ok ? (
            <p className="font-mono text-2xl leading-[1.875rem] font-medium tabular-nums text-foreground">
              {trainsResult.data.length}
            </p>
          ) : null}
        </div>

        {!trainsResult.ok ? (
          <p role="alert" className="mt-2 text-sm leading-5 text-destructive">
            We could not load trains right now.{" "}
            <Link
              href={retryHref}
              className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none hover:text-[#08443f] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Try again
            </Link>
          </p>
        ) : null}
      </section>
    </div>
  )
}
