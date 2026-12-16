import Image from "next/image"
import { Map, ShieldCheck, Ticket } from "lucide-react"

import { BrandMark } from "@/components/brand-mark"

// Photograph: "Bernina Express in Mountains in Switzerland" (Pexels photo 16418189)
// https://www.pexels.com/photo/bernina-express-in-mountains-in-switzerland-16418189/
// Used under the Pexels License (https://www.pexels.com/license/).

const FEATURES = [
  { icon: Ticket, label: "Easy Online Ticket Booking" },
  { icon: ShieldCheck, label: "Secure & Fast Payments" },
  { icon: Map, label: "Manage Your Journeys Easily" },
] as const

function RouteLine() {
  return (
    <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-white/90">
      <span>CEN</span>
      <span aria-hidden="true" className="flex items-center">
        <span className="size-1.5 rounded-full bg-amber-500" />
        <span className="relative mx-1.5 h-px w-14 bg-white/35">
          <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-amber-500" />
        </span>
        <span className="size-1.5 rounded-full bg-white" />
      </span>
      <span>RIV</span>
    </div>
  )
}

export function AuthLayout({
  children,
  formId = "register-form",
  skipLabel = "Skip to sign-up form",
}: {
  children: React.ReactNode
  formId?: string
  skipLabel?: string
}) {
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-2">
      <a
        href={`#${formId}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {skipLabel}
      </a>

      <aside
        aria-label="About Railway Express"
        className="relative isolate flex flex-col overflow-hidden bg-ink-950 px-6 py-6 text-white sm:px-9 lg:sticky lg:top-0 lg:h-svh lg:self-start lg:px-12 lg:py-8 xl:px-14 xl:py-10"
      >
        <Image
          src="/images/register-hero.jpg"
          alt="A red alpine train curving along a mountainside beneath snow-capped peaks"
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="-z-20 object-cover object-[64%_center] brightness-[0.5] saturate-[0.75]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink-950/45" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950 via-ink-950/50 to-ink-950/20"
        />

        <div className="flex items-center gap-2.5">
          <BrandMark className="h-4 w-8 text-amber-500" />
          <span className="font-heading text-sm font-semibold tracking-[-0.01em] text-white">
            Railway Express Tickets
          </span>
        </div>

        <div className="mt-auto pt-12 lg:pt-16">
          <RouteLine />

          <p className="mt-4 max-w-[20ch] font-heading text-[clamp(2rem,3.2vw,2.85rem)] leading-[1.08] font-bold tracking-[-0.025em] text-balance text-white">
            Every Great Journey Starts Here.
          </p>

          <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-white/75">
            Join thousands of passengers and make your next train journey easier, faster, and more
            comfortable.
          </p>

          <div className="hidden lg:block">
            <div aria-hidden="true" className="my-7 h-px w-full bg-white/15" />

            <ul className="space-y-3.5">
              {FEATURES.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-sm font-medium text-white/90">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-amber-500 ring-1 ring-white/10">
                    <Icon aria-hidden="true" className="size-[18px]" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex items-center justify-center px-4 py-10 outline-none sm:px-6 lg:px-10 lg:py-12"
      >
        {children}
      </main>
    </div>
  )
}
