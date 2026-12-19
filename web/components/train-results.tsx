import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import type { TrainRow } from "@/lib/dashboard-types"
import { formatMoney } from "@/lib/format"
import { cn } from "@/lib/utils"

type TrainResultsProps = {
  trains: TrainRow[]
  searchQuery?: string
}

type LocalDateParts = {
  dateKey: string
  dateLabel: string
  timeLabel: string
}

function getLocalDateParts(value: string, timeZone: string): LocalDateParts | null {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date)

    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((part) => part.type === type)?.value ?? ""

    const year = get("year")
    const month = get("month")
    const day = get("day")
    const hour = get("hour")
    const minute = get("minute")

    if (!year || !month || !day || !hour || !minute) return null

    const dateLabel = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date)

    return {
      dateKey: `${year}-${month}-${day}`,
      dateLabel,
      timeLabel: `${hour}:${minute}`,
    }
  } catch {
    const fallback = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZoneName: "short",
    }).format(date)

    return {
      dateKey: fallback,
      dateLabel: fallback,
      timeLabel: fallback,
    }
  }
}

function formatStatus(status: string) {
  if (!status) return "Status unavailable"
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function TrainResults({ trains, searchQuery }: TrainResultsProps) {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_auto] gap-4 border-b border-border bg-secondary/50 px-4 py-3 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase md:grid">
        <span>Train</span>
        <span>Route</span>
        <span>Departure</span>
        <span>Arrival</span>
        <span>Fare</span>
        <span className="text-right">Action</span>
      </div>

      <ul className="divide-y divide-border">
        {trains.map((train) => {
          const departure = getLocalDateParts(train.departureTime, train.timezone)
          const arrival = getLocalDateParts(train.arrivalTime, train.timezone)
          const differentDay =
            departure && arrival ? departure.dateKey !== arrival.dateKey : false

          return (
            <li
              key={train._id}
              className="px-4 py-4 transition-colors duration-150 hover:bg-secondary/30"
            >
              <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_auto] md:items-start">
                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase md:hidden">
                    Train
                  </p>
                  <p className="mt-1 font-heading text-base leading-6 font-semibold text-foreground md:mt-0">
                    <span className="font-mono text-sm font-medium tracking-normal text-muted-foreground">
                      {train.trainNumber}
                    </span>
                    <span className="mx-2 text-border" aria-hidden="true">
                      ·
                    </span>
                    <span>{train.name}</span>
                  </p>
                  <p className="mt-1 text-sm leading-5 text-muted-foreground">
                    {formatStatus(train.status)}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase md:hidden">
                    Route
                  </p>
                  <p className="mt-1 font-mono text-sm leading-6 text-foreground tabular-nums md:mt-0">
                    <span className="block break-all">{train.originStationId}</span>
                    <span className="my-1 block text-xs text-muted-foreground">to</span>
                    <span className="block break-all">{train.destinationStationId}</span>
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase md:hidden">
                    Departure
                  </p>
                  {departure ? (
                    <p className="mt-1 md:mt-0">
                      <span className="block font-mono text-base font-medium text-foreground tabular-nums">
                        {departure.timeLabel}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                        {departure.dateLabel}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground md:mt-0">
                      Data unavailable
                    </p>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase md:hidden">
                    Arrival
                  </p>
                  {arrival ? (
                    <p className="mt-1 md:mt-0">
                      <span className="block font-mono text-base font-medium text-foreground tabular-nums">
                        {arrival.timeLabel}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                        {arrival.dateLabel}
                      </span>
                      {differentDay ? (
                        <span className="mt-2 inline-flex rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-foreground">
                          +1 day
                        </span>
                      ) : null}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground md:mt-0">
                      Data unavailable
                    </p>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase md:hidden">
                    Fare
                  </p>
                  <p className="mt-1 font-mono text-base font-medium text-foreground tabular-nums md:mt-0">
                    {formatMoney(train.fare)}
                  </p>
                </div>

                <div className="flex items-start md:justify-end">
                  <Link
                    href={`/trips/${encodeURIComponent(train._id)}${searchQuery ? `?${searchQuery}` : ""}`}
                    aria-label={`Book train ${train.trainNumber} ${train.name}`}
                    className={cn(buttonVariants({ size: "lg" }), "min-w-[7.5rem] md:min-w-[6.5rem]")}
                  >
                    Book this train
                  </Link>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
