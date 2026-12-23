import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { BookingForm } from "@/components/booking-form"
import { getSessionUser } from "@/lib/session"

export const metadata: Metadata = {
  title: "Booking",
}

type BookingPageProps = {
  params: Promise<{ trainId: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const RETURN_PARAM_KEYS = ["from", "to", "date", "passengers", "class"] as const
const MAX_PASSENGER_CARDS = 6

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function normalisePassengerCount(value: string | undefined) {
  if (!value || !/^\d+$/.test(value)) return 1
  const count = Number(value)
  if (!Number.isFinite(count) || count < 1) return 1
  return Math.min(count, MAX_PASSENGER_CARDS)
}

export default async function BookingPage({ params, searchParams }: BookingPageProps) {
  const { trainId } = await params
  const query = await searchParams
  const sessionUser = await getSessionUser()

  const returnParams = new URLSearchParams()
  for (const key of RETURN_PARAM_KEYS) {
    const value = first(query[key])
    if (value) {
      returnParams.set(key, value)
    }
  }
  const returnQuery = returnParams.toString()
  const backHref = returnQuery ? `/search?${returnQuery}` : "/search"
  const passengerCount = normalisePassengerCount(first(query.passengers))
  const serviceDate = first(query.date) ?? ""
  const fromStationId = first(query.from) ?? ""
  const toStationId = first(query.to) ?? ""
  const classCode = first(query.class) ?? ""

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:pt-12">
      <p className="text-sm leading-5">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to search
        </Link>
      </p>

      <header className="mt-4 max-w-[60ch]">
        <h1 className="font-heading text-[1.875rem] leading-9 font-bold tracking-[-0.02em] text-foreground">
          Who&apos;s travelling?
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">
          Enter names exactly as they appear on each passenger&apos;s ID.
        </p>
        <p className="mt-2 text-sm leading-5 text-muted-foreground">
          Selected train <span className="font-mono text-foreground">{trainId}</span>
        </p>
      </header>

      <div className="mt-6">
        <BookingForm
          trainId={trainId}
          serviceDate={serviceDate}
          fromStationId={fromStationId}
          toStationId={toStationId}
          classCode={classCode}
          passengerCount={passengerCount}
          isGuest={!sessionUser}
          backHref={backHref}
        />
      </div>
    </div>
  )
}
