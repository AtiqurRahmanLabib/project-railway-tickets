import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, TrainFront } from "lucide-react"

import { PayNowButton } from "@/components/pay-now-button"
import { apiGet } from "@/lib/api"
import { formatMoney } from "@/lib/format"
import { getSessionUser } from "@/lib/session"

const API_BASE_URL = (process.env.API_BASE_URL ?? "http://localhost:4000").replace(/\/+$/, "")

export const metadata: Metadata = {
  title: "Review and pay",
}

async function initPayment() {
  "use server"
  const cookie = (await headers()).get("cookie")

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/payments/init`, {
      method: "GET",
      headers: {
        ...(cookie ? { cookie } : {}),
      },
      cache: "no-store",
    })

    const payload = (await response.json().catch(() => null)) as
      | { success?: boolean; url?: string; detail?: string }
      | null

    if (!response.ok || !payload) {
      return {
        ok: false,
        error: {
          status: response.status,
          detail: payload?.detail ?? "Payment initiation failed.",
        },
      }
    }

    if (payload.success && payload.url) {
      return { ok: true, data: { url: payload.url } }
    }

    return {
      ok: false,
      error: {
        status: response.status,
        detail: payload?.detail ?? "We could not start the payment.",
      },
    }
  } catch {
    return {
      ok: false,
      error: {
        status: 0,
        detail: "The payment service is unreachable right now. Please try again.",
      },
    }
  }
}

type BookingPassenger = {
  fullName: string
  age: number
  gender?: string
  idType?: string
  idLast4?: string
}

type BookingDetail = {
  bookingId: string
  trainId: string
  serviceDate?: string
  fromStationId?: string
  toStationId?: string
  classCode?: string
  status: string
  contact: {
    name: string
    email: string
    phone: string
  }
  passengers: BookingPassenger[]
  train?: {
    trainNumber: string
    name: string
    originStationId: string
    destinationStationId: string
    timezone: string
    departureTime: string
    arrivalTime: string
    fare: { amountMinor: number; currency: string }
  }
  total?: {
    amountMinor: number
    currency: string
  }
  createdAt?: string
  updatedAt?: string
}

type PaymentPageProps = {
  params: Promise<{ bookingId: string }>
}

function formatServiceDate(value: string) {
  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

type LocalTime = {
  time: string
  date: string
  dateKey: string
}

function getLocalTime(value: string | undefined, timeZone: string | undefined): LocalTime | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  const zone = timeZone ? { timeZone } : {}

  try {
    const keyParts = new Intl.DateTimeFormat("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...zone,
    }).formatToParts(date)
    const keyOf = (type: Intl.DateTimeFormatPartTypes) =>
      keyParts.find((part) => part.type === type)?.value ?? ""

    return {
      time: new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        ...zone,
      }).format(date),
      date: new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        ...zone,
      }).format(date),
      dateKey: `${keyOf("year")}-${keyOf("month")}-${keyOf("day")}`,
    }
  } catch {
    return {
      time: new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(date),
      date: new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
      }).format(date),
      dateKey: date.toISOString().slice(0, 10),
    }
  }
}

export default async function PaymentPage({ params }: PaymentPageProps) {
  const { bookingId } = await params
  const sessionUser = await getSessionUser()
  const encodedBookingId = encodeURIComponent(bookingId)
  const paymentPath = `/bookings/${encodedBookingId}/payment`

  if (!sessionUser) {
    redirect(`/sign-in?next=${encodeURIComponent(paymentPath)}`)
  }

  const result = await apiGet<BookingDetail>(`/api/v1/bookings/${encodedBookingId}`)

  if (!result.ok && result.error.status === 401) {
    redirect(`/sign-in?next=${encodeURIComponent(paymentPath)}`)
  }

  const backLink = (
    <p className="text-sm leading-5">
      <Link
        href="/account/bookings"
        className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        My bookings
      </Link>
    </p>
  )

  if (!result.ok) {
    return (
      <div className="mx-auto w-full max-w-[760px] px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:pt-12">
        {backLink}
        <header className="mt-4 max-w-[60ch]">
          <h1 className="font-heading text-[1.875rem] leading-9 font-bold tracking-[-0.02em] text-foreground sm:text-[2.375rem] sm:leading-[2.75rem]">
            Review and pay
          </h1>
        </header>
        <div
          role="alert"
          className="mt-6 rounded-[10px] border border-destructive/30 bg-destructive/5 p-5"
        >
          <p className="text-sm font-semibold text-destructive">
            We could not load this booking
          </p>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            {result.error.detail}{" "}
            <Link
              href={paymentPath}
              className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none hover:text-[#08443f] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Try again
            </Link>
          </p>
        </div>
      </div>
    )
  }

  const booking = result.data
  const train = booking.train
  const fromLabel = booking.fromStationId || train?.originStationId || "Origin"
  const toLabel = booking.toStationId || train?.destinationStationId || "Destination"
  const departure = getLocalTime(train?.departureTime, train?.timezone)
  const arrival = getLocalTime(train?.arrivalTime, train?.timezone)
  const differentArrivalDay = Boolean(
    departure && arrival && departure.dateKey !== arrival.dateKey
  )
  const statusLabel =
    booking.status.charAt(0).toUpperCase() + booking.status.slice(1).toLowerCase()
  const serviceDateLabel = booking.serviceDate
    ? formatServiceDate(booking.serviceDate)
    : "Service date not selected"
  const totalLabel = booking.total ? formatMoney(booking.total) : undefined

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:px-8 lg:pt-12">
      {backLink}

      <header className="mt-4 max-w-[60ch]">
        <h1 className="font-heading text-[1.875rem] leading-9 font-bold tracking-[-0.02em] text-foreground sm:text-[2.375rem] sm:leading-[2.75rem]">
          Review and pay
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">
          Check the booking below before continuing to payment.
        </p>
      </header>

      <div className="mt-7 overflow-hidden rounded-[10px] border border-border bg-card lg:grid lg:grid-cols-[minmax(0,1fr)_21rem]">
        <article aria-label="Booking details">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-secondary/40 px-5 py-3.5 sm:px-7">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Booking reference</p>
              <p className="mt-0.5 font-mono text-sm font-medium break-all text-foreground">
                {booking.bookingId}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/60 bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-foreground">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-500" />
              {statusLabel}
            </span>
          </div>

          <div className="px-5 pt-6 pb-5 sm:px-7 sm:pt-7">
            <div className="flex flex-wrap items-end gap-x-4 gap-y-1.5">
              <p className="font-heading text-[2.5rem] leading-none font-bold tracking-[-0.02em] text-foreground sm:text-5xl">
                {train?.trainNumber ?? "Train"}
              </p>
              <div className="min-w-0 pb-0.5">
                <p className="font-heading text-lg leading-6 font-semibold text-foreground">
                  {train?.name ?? booking.trainId}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">{serviceDateLabel}</p>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-2 sm:gap-x-5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">From</p>
                <p className="mt-1 font-heading text-lg leading-6 font-bold tracking-[-0.01em] break-words text-foreground uppercase sm:text-2xl sm:leading-8">
                  {fromLabel}
                </p>
                {departure ? (
                  <p className="mt-2">
                    <span className="font-mono text-base font-medium tabular-nums text-foreground sm:text-lg">
                      {departure.time}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {departure.date}
                    </span>
                  </p>
                ) : null}
              </div>

              <div
                aria-hidden="true"
                className="flex w-8 items-center gap-0 pt-7 sm:w-24 lg:w-32"
              >
                <span className="size-2 shrink-0 rounded-full bg-primary" />
                <span className="h-px flex-1 border-t border-dashed border-ink-600/60" />
                <span className="hidden size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card sm:flex">
                  <TrainFront className="size-3.5 text-primary" />
                </span>
                <span className="h-px flex-1 border-t border-dashed border-ink-600/60" />
                <span className="size-2 shrink-0 rounded-full border-2 border-primary bg-card" />
              </div>

              <div className="min-w-0 text-right">
                <p className="text-xs font-medium text-muted-foreground">To</p>
                <p className="mt-1 font-heading text-lg leading-6 font-bold tracking-[-0.01em] break-words text-foreground uppercase sm:text-2xl sm:leading-8">
                  {toLabel}
                </p>
                {arrival ? (
                  <p className="mt-2">
                    <span className="font-mono text-base font-medium tabular-nums text-foreground sm:text-lg">
                      {arrival.time}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {arrival.date}
                    </span>
                    {differentArrivalDay ? (
                      <span className="mt-1 inline-flex rounded-[4px] border border-border bg-secondary px-1.5 py-0.5 text-[11px] font-medium leading-4 text-foreground">
                        Next day
                      </span>
                    ) : null}
                  </p>
                ) : null}
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Class</dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {booking.classCode || "Any"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Passengers</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {booking.passengers.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Fare per passenger</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {train ? formatMoney(train.fare) : "Unavailable"}
                </dd>
              </div>
            </dl>
          </div>

          <section
            aria-labelledby="passengers-heading"
            className="border-t border-border px-5 py-5 sm:px-7 sm:py-6"
          >
            <h2
              id="passengers-heading"
              className="font-heading text-lg leading-6 font-semibold text-card-foreground"
            >
              Passengers
            </h2>
            <ol className="mt-2 divide-y divide-border">
              {booking.passengers.map((passenger, index) => (
                <li
                  key={`${passenger.fullName}-${index}`}
                  className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-start gap-x-3 py-3 first:pt-2 last:pb-0"
                >
                  <span className="pt-1 font-mono text-xs text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-base leading-6 font-semibold text-foreground">
                      {passenger.fullName}
                      {index === 0 ? (
                        <span className="ml-2 inline-block rounded-[4px] border border-border bg-secondary px-1.5 py-0.5 align-middle text-[11px] leading-4 font-medium text-muted-foreground">
                          Lead
                        </span>
                      ) : null}
                    </p>
                    <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm leading-5 text-muted-foreground">
                      <div className="flex gap-1.5">
                        <dt>Age</dt>
                        <dd className="font-mono tabular-nums text-foreground">
                          {passenger.age}
                        </dd>
                      </div>
                      {passenger.gender ? (
                        <div className="flex gap-1.5">
                          <dt>Gender</dt>
                          <dd className="capitalize text-foreground">{passenger.gender}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                  {passenger.idLast4 ? (
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-foreground">ID</p>
                      <p className="mt-0.5 font-mono text-sm text-foreground">
                        ••••{passenger.idLast4}
                      </p>
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>

          <section
            aria-labelledby="contact-heading"
            className="border-t border-border px-5 py-5 sm:px-7 sm:py-6"
          >
            <h2
              id="contact-heading"
              className="font-heading text-lg leading-6 font-semibold text-card-foreground"
            >
              Ticket contact
            </h2>
            <dl className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Name</dt>
                <dd className="mt-1 text-sm leading-5 font-medium break-words text-foreground">
                  {booking.contact.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Email</dt>
                <dd className="mt-1 text-sm leading-5 font-medium break-words text-foreground">
                  {booking.contact.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Phone</dt>
                <dd className="mt-1 font-mono text-sm leading-5 tabular-nums text-foreground">
                  {booking.contact.phone}
                </dd>
              </div>
            </dl>
          </section>
        </article>

        <aside
          aria-label="Payment summary"
          className="relative border-t border-dashed border-ink-600/45 px-5 py-6 sm:px-7 lg:border-t-0 lg:border-l lg:px-6"
        >
          <span
            aria-hidden="true"
            className="absolute -top-[9px] -left-[9px] size-[18px] rounded-full bg-background lg:hidden"
          />
          <span
            aria-hidden="true"
            className="absolute -top-[9px] -right-[9px] size-[18px] rounded-full bg-background lg:hidden"
          />
          <span
            aria-hidden="true"
            className="absolute -top-[9px] -left-[9px] hidden size-[18px] rounded-full bg-background lg:block"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-[9px] -left-[9px] hidden size-[18px] rounded-full bg-background lg:block"
          />

          <div className="lg:sticky lg:top-6">
            <p className="text-sm font-medium text-muted-foreground">Total due</p>
            <p className="mt-1.5 font-mono text-[2.125rem] leading-none font-semibold tabular-nums text-foreground">
              {totalLabel ?? "Not available"}
            </p>

            <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm leading-5">
              {train ? (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">Fare per passenger</dt>
                  <dd className="font-mono tabular-nums text-foreground">
                    {formatMoney(train.fare)}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Passengers</dt>
                <dd className="font-mono tabular-nums text-foreground">
                  {booking.passengers.length}
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-dashed border-border pt-5">
              <PayNowButton amountLabel={totalLabel} onInit={initPayment} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
