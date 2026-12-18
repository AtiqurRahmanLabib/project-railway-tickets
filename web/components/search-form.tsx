"use client"

import * as React from "react"
import { ArrowLeftRight, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export type SearchFormDefaults = {
  from?: string
  to?: string
  date?: string
  passengers?: string
}

const CELL =
  "relative flex flex-col justify-center gap-0.5 bg-card px-4 py-3 transition-colors duration-150 hover:bg-secondary focus-within:z-10 focus-within:bg-card focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ring motion-reduce:transition-none"

const LABEL =
  "text-[13px] leading-5 font-semibold tracking-[0.01em] text-muted-foreground"

const FIELD =
  "h-11 w-full min-w-0 appearance-none rounded-none border-0 bg-transparent p-0 text-base leading-6 font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground/70 sm:text-[17px]"

export function SearchForm({ defaults }: { defaults?: SearchFormDefaults }) {
  const [from, setFrom] = React.useState(defaults?.from ?? "")
  const [to, setTo] = React.useState(defaults?.to ?? "")

  function swapStations() {
    setFrom(to)
    setTo(from)
  }

  return (
    <div>
      <form
        role="search"
        aria-label="Train search"
        action="/search"
        method="get"
        className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border text-foreground [color-scheme:light] md:grid-cols-2 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,0.75fr)_minmax(0,1fr)_auto]"
      >
        <div className={cn(CELL, "md:col-span-2 xl:col-span-1")}>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:gap-3">
            <div className="min-w-0 flex-1 space-y-0.5">
              <Label htmlFor="search-from" className={LABEL}>
                From
              </Label>
              <input
                id="search-from"
                name="from"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                placeholder="Origin"
                autoComplete="off"
                className={FIELD}
              />
            </div>

            <div className="relative flex w-full shrink-0 items-center justify-center sm:w-16 sm:self-end">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-input"
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-input"
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 right-0 size-1.5 -translate-y-1/2 rounded-full bg-input"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={swapStations}
                aria-label="Swap origin and destination"
                title="Swap origin and destination"
                className="relative z-10 size-11 rounded-[4px] border-border bg-card text-foreground hover:bg-secondary focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <ArrowLeftRight aria-hidden="true" className="size-4" />
              </Button>
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <Label htmlFor="search-to" className={LABEL}>
                To
              </Label>
              <input
                id="search-to"
                name="to"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                placeholder="Destination"
                autoComplete="off"
                className={FIELD}
              />
            </div>
          </div>
        </div>

        <div className={CELL}>
          <Label htmlFor="search-date" className={LABEL}>
            Journey date
          </Label>
          <input
            id="search-date"
            name="date"
            type="date"
            required
            defaultValue={defaults?.date ?? ""}
            className={cn(FIELD, "tabular-nums")}
          />
        </div>

        <div className={CELL}>
          <Label htmlFor="search-passengers" className={LABEL}>
            Passengers
          </Label>
          <input
            id="search-passengers"
            name="passengers"
            type="number"
            min={1}
            step={1}
            required
            inputMode="numeric"
            defaultValue={defaults?.passengers ?? "1"}
            className={cn(FIELD, "tabular-nums")}
          />
        </div>

        <div className={CELL}>
          <Label htmlFor="search-class" className={LABEL}>
            Class
          </Label>
          <div className="relative">
            <select
              id="search-class"
              name="class"
              defaultValue="any"
              className={cn(FIELD, "cursor-pointer pr-7")}
            >
              <option value="any">Any class</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>

        <div className="flex items-center bg-card p-3">
          <Button
            type="submit"
            className="h-12 w-full rounded-[4px] bg-primary px-6 text-[15px] font-semibold text-primary-foreground shadow-none hover:bg-[#08443f] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card xl:min-w-[160px]"
          >
            Search trips
          </Button>
        </div>
      </form>

      <p className="mt-3 text-sm text-muted-foreground">
        Station names and codes are both accepted.
      </p>
    </div>
  )
}
