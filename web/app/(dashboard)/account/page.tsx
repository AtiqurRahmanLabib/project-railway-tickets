import Link from "next/link"
import { ArrowRight, TrainFront } from "lucide-react"

import { ErrorState } from "@/components/dashboard/states"
import { MetricCard, PageHeader, Panel } from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import { apiGet } from "@/lib/api"
import type { BookingRow, PaymentRow, Profile } from "@/lib/dashboard-types"
import { cn } from "@/lib/utils"

export default async function AccountOverviewPage() {
  const [profileResult, bookingsResult, ticketsResult, paymentsResult] = await Promise.all([
    apiGet<Profile>("/api/v1/me/profile"),
    apiGet<BookingRow[]>("/api/v1/me/bookings"),
    apiGet<BookingRow[]>("/api/v1/me/tickets"),
    apiGet<PaymentRow[]>("/api/v1/me/payments"),
  ])

  const pageHeader = (
    <PageHeader
      overline="Passenger dashboard"
      title={
        profileResult.ok
          ? `Welcome back, ${profileResult.data.name.split(/\s+/)[0] || "traveller"}`
          : "Your account"
      }
      description="Manage your bookings, tickets, payments, and profile from one place."
      action={
        <Link
          href="/trains"
          className={cn(buttonVariants({ size: "lg" }), "h-10 gap-2 px-4 font-semibold")}
        >
          <TrainFront aria-hidden="true" className="size-4" />
          Book a trip
        </Link>
      }
    />
  )

  if (!profileResult.ok) {
    return (
      <>
        {pageHeader}
        <ErrorState
          title="We could not load your account"
          detail={profileResult.error.detail}
          code={profileResult.error.code}
        />
      </>
    )
  }

  const unavailable = (
    <span className="font-heading text-lg leading-tight font-semibold text-muted-foreground">
      Data unavailable
    </span>
  )

  return (
    <>
      {pageHeader}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Bookings"
          value={bookingsResult.ok ? bookingsResult.data.length : unavailable}
          hint={bookingsResult.ok ? "Trips linked to your account." : "Could not reach the bookings API."}
          href="/account/bookings"
          linkLabel="View bookings"
        />
        <MetricCard
          label="Tickets"
          value={ticketsResult.ok ? ticketsResult.data.length : unavailable}
          hint={ticketsResult.ok ? "Issued tickets ready for travel." : "Could not reach the tickets API."}
          href="/account/tickets"
          linkLabel="View tickets"
        />
        <MetricCard
          label="Payments"
          value={paymentsResult.ok ? paymentsResult.data.length : unavailable}
          hint={paymentsResult.ok ? "Payments recorded for your bookings." : "Could not reach the payments API."}
          href="/account/payments"
          linkLabel="View payments"
        />
        <MetricCard
          label="Account"
          value={profileResult.data.emailVerified ? "Verified" : "Unverified"}
          hint="Email verification status for your profile."
          href="/account/profile"
          linkLabel="View profile"
        />
      </div>

      <div className="mt-6">
        <Panel
          title="Next steps"
          description="Use the shortcuts below or the sidebar to move between your dashboard sections."
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              {
                href: "/account/bookings",
                title: "My bookings",
                description: "Review upcoming and past journeys.",
              },
              {
                href: "/account/tickets",
                title: "Tickets",
                description: "Find issued tickets for your trips.",
              },
              {
                href: "/account/payments",
                title: "Payments",
                description: "See payment records linked to your bookings.",
              },
              {
                href: "/account/profile",
                title: "Profile",
                description: "Check your account and verification details.",
              },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full items-start justify-between gap-3 rounded-lg border border-border bg-background p-4 transition-colors duration-150 outline-none hover:border-primary/40 hover:bg-secondary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{item.title}</span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}
