"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeftRight, ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

const FIELD_CONTROL =
  "h-12 rounded-lg border-ink-950/20 bg-white px-3 text-base text-ink-950 shadow-none transition-colors hover:border-ink-950/35 focus-visible:border-green-700 focus-visible:ring-2 focus-visible:ring-green-700/25 sm:text-[15px]"

const FIELD_LABEL = "text-xs font-semibold tracking-[0.02em] text-ink-950/80"

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-white"

export function HeroSearchPanel() {
  const [from, setFrom] = React.useState("")
  const [to, setTo] = React.useState("")

  function swapStations() {
    setFrom(to)
    setTo(from)
  }

  return (
    <section
      aria-labelledby="booking-panel-heading"
      className="overflow-hidden rounded-2xl bg-white text-ink-950 shadow-[0_28px_70px_-24px_rgba(8,26,34,0.55)] ring-1 ring-ink-950/10 [color-scheme:light]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-ink-950/10 px-5 sm:px-7">
        <div className="flex items-center gap-6">
          <h2
            id="booking-panel-heading"
            className="-mb-px inline-flex min-h-12 items-center border-b-2 border-green-700 text-sm font-semibold text-ink-950"
          >
            Book a seat
          </h2>
          <Link
            href="/account/bookings"
            className={cn(
              "-mb-px inline-flex min-h-12 items-center border-b-2 border-transparent text-sm font-medium text-ink-600 transition-colors duration-150 hover:text-ink-950",
              FOCUS_RING
            )}
          >
            My bookings
          </Link>
        </div>

        <p className="hidden items-center gap-2 text-xs font-medium text-ink-600 sm:flex">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-green-700" />
          One-way journeys
        </p>
      </div>

      <form
        id="booking-search"
        role="search"
        aria-label="Train search"
        action="/search"
        method="get"
        className="grid grid-cols-2 gap-x-3 gap-y-4 px-5 py-5 sm:grid-cols-3 sm:gap-x-4 sm:px-7 sm:py-6 xl:grid-cols-[minmax(0,2.35fr)_minmax(0,0.95fr)_minmax(0,0.85fr)_minmax(0,1fr)_auto] xl:items-end xl:gap-x-3"
      >
        <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 sm:col-span-3 sm:gap-3 xl:col-span-1 xl:gap-2">
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="from" className={FIELD_LABEL}>
              From
            </Label>
            <Input
              id="from"
              name="from"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              placeholder="Origin"
              autoComplete="off"
              className={FIELD_CONTROL}
            />
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={swapStations}
            aria-label="Swap origin and destination"
            title="Swap origin and destination"
            className={cn(
              "h-12 w-11 shrink-0 rounded-lg border-ink-950/20 bg-[#f7f3ea] text-ink-950 hover:border-ink-950/35 hover:bg-[#efe8db] aria-expanded:bg-[#f7f3ea]",
              "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            )}
          >
            <ArrowLeftRight aria-hidden="true" className="size-4" />
          </Button>

          <div className="min-w-0 space-y-1.5">
            <Label htmlFor="to" className={FIELD_LABEL}>
              To
            </Label>
            <Input
              id="to"
              name="to"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              placeholder="Destination"
              autoComplete="off"
              className={FIELD_CONTROL}
            />
          </div>
        </div>

        <div className="col-span-2 min-w-0 space-y-1.5 sm:col-span-1">
          <Label htmlFor="date" className={FIELD_LABEL}>
            Journey date
          </Label>
          <Input
            id="date"
            name="date"
            type="date"
            required
            className={FIELD_CONTROL}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="passengers" className={FIELD_LABEL}>
            Passengers
          </Label>
          <Input
            id="passengers"
            name="passengers"
            type="number"
            min={1}
            step={1}
            defaultValue={1}
            inputMode="numeric"
            required
            className={cn(FIELD_CONTROL, "tabular-nums")}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="class" className={FIELD_LABEL}>
            Class
          </Label>
          <Select
            items={{ any: "Any class" }}
            defaultValue="any"
            name="class"
          >
            <SelectTrigger
              id="class"
              className={cn(
                FIELD_CONTROL,
                "flex w-full items-center justify-between gap-2 text-left data-[size=default]:h-12 [&_svg]:text-ink-600"
              )}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              sideOffset={6}
              className="border border-ink-950/10 bg-white text-ink-950 shadow-[0_16px_36px_-12px_rgba(8,26,34,0.35)] ring-ink-950/10"
            >
              <SelectItem
                value="any"
                className="cursor-default py-2 focus:bg-[#efe8db] focus:text-ink-950 data-highlighted:bg-[#efe8db] data-highlighted:text-ink-950"
              >
                Any class
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-2 sm:col-span-3 xl:col-span-1">
          <Button
            type="submit"
            className={cn(
              "h-12 w-full rounded-lg bg-green-700 px-5 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(39,103,73,0.7)]",
              "hover:bg-[#1f5740] active:bg-[#194a36]",
              "focus-visible:border-green-700 focus-visible:ring-2 focus-visible:ring-ink-950 focus-visible:ring-offset-2 focus-visible:ring-offset-white",
              "xl:min-w-[150px]"
            )}
          >
            Search trains
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-150 group-hover/button:translate-x-0.5 motion-reduce:transition-none"
            />
          </Button>
        </div>
      </form>
    </section>
  )
}
