import {
  Armchair,
  Check,
  CreditCard,
  QrCode,
  ShieldCheck,
  Smartphone,
  Ticket,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

type PromiseVisualKind = "seat" | "payment" | "ticket"

type Promise = {
  title: string
  description: string
  icon: LucideIcon
  visual: PromiseVisualKind
}

const PROMISES: readonly Promise[] = [
  {
    title: "Never overbooked",
    description:
      "Seat claims are atomic, so the same seat cannot be confirmed twice for the same journey.",
    icon: Armchair,
    visual: "seat",
  },
  {
    title: "Secure payments",
    description:
      "A booking is confirmed only after the server verifies payment with the provider.",
    icon: ShieldCheck,
    visual: "payment",
  },
  {
    title: "Paperless tickets",
    description:
      "Your ticket is saved to your account and sent by email and SMS, ready to show on your phone.",
    icon: Ticket,
    visual: "ticket",
  },
]

function SeatVisual() {
  return (
    <div className="relative flex h-[116px] w-full max-w-[292px] flex-col justify-between overflow-hidden rounded-xl bg-[#fbfaf7] p-4 text-ink-950 shadow-[0_16px_32px_-16px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-ink-600 uppercase">
          Seat claim
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
          <Check className="size-3" strokeWidth={2.5} />
          Confirmed
        </span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xl leading-none font-semibold tracking-[-0.02em]">
            SEAT 12A
          </p>
          <p className="mt-1.5 text-[11px] leading-none text-ink-600">
            One seat · one confirmed booking
          </p>
        </div>
        <Armchair
          className="size-8 shrink-0 text-ink-950/15"
          strokeWidth={1.5}
        />
      </div>
    </div>
  )
}

function PaymentVisual() {
  return (
    <div className="relative flex h-[116px] w-full max-w-[292px] flex-col justify-between overflow-hidden rounded-xl bg-[#fbfaf7] p-4 text-ink-950 shadow-[0_16px_32px_-16px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-ink-600 uppercase">
          Payment check
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
          <ShieldCheck className="size-3" strokeWidth={2.5} />
          Verified
        </span>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-ink-950/10 bg-white px-2 py-1 text-[11px] font-semibold text-ink-950">
            <CreditCard className="size-3.5 text-green-700" />
            Cards
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-ink-950/10 bg-white px-2 py-1 text-[11px] font-semibold text-ink-950">
            <Smartphone className="size-3.5 text-green-700" />
            Mobile banking
          </span>
        </div>
        <p className="mt-2 text-[11px] leading-none text-ink-600">
          Confirmation waits for the provider’s answer.
        </p>
      </div>
    </div>
  )
}

function TicketVisual() {
  return (
    <div className="relative flex h-[116px] w-full max-w-[292px] items-stretch overflow-hidden rounded-xl bg-[#fbfaf7] text-ink-950 shadow-[0_16px_32px_-16px_rgba(0,0,0,0.45)]">
      <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-ink-600 uppercase">
            E-ticket
          </span>
          <span className="text-[10px] font-semibold text-green-700">
            On your phone
          </span>
        </div>

        <div>
          <p className="font-mono text-lg leading-none font-semibold tracking-[0.08em]">
            K7Q2XM
          </p>
          <p className="mt-1.5 text-[11px] leading-none text-ink-600">
            Saved in your account
          </p>
        </div>
      </div>

      <div className="relative flex w-[72px] shrink-0 items-center justify-center border-l border-dashed border-ink-950/20 bg-green-100/70">
        <span className="absolute -top-2 -left-2 size-4 rounded-full bg-green-700" />
        <span className="absolute -bottom-2 -left-2 size-4 rounded-full bg-green-700" />
        <QrCode className="size-9 text-ink-950" strokeWidth={1.5} />
      </div>
    </div>
  )
}

function PromiseVisual({ kind }: { kind: PromiseVisualKind }) {
  if (kind === "seat") {
    return <SeatVisual />
  }

  if (kind === "payment") {
    return <PaymentVisual />
  }

  return <TicketVisual />
}

export function HeroPromises() {
  return (
    <section aria-labelledby="promises-heading" className="relative text-white">
      <div className="mx-auto max-w-[1160px] px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        <div className="flex flex-col gap-4 border-t border-white/15 pt-12 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pt-16">
          <h2
            id="promises-heading"
            className="max-w-[18ch] font-heading text-[clamp(2rem,3.8vw,3.4rem)] leading-[1.06] font-bold tracking-[-0.03em] text-balance text-white"
          >
            Built so the seat you pay for is the seat you get.
          </h2>
          <p className="max-w-[24ch] shrink-0 text-base leading-snug text-green-100 lg:pb-1.5 lg:text-lg">
            Three promises behind every booking.
          </p>
        </div>

        <ul className="mt-10 grid border-t border-white/15 lg:mt-12 lg:grid-cols-3">
          {PROMISES.map(({ title, description, icon: Icon, visual }, index) => (
            <li
              key={title}
              className={cn(
                "grid gap-6 pt-8 md:grid-cols-[292px_minmax(0,1fr)] md:items-start md:gap-8 lg:block",
                index > 0 && "border-t border-white/15",
                index === 0
                  ? "lg:pr-8"
                  : "lg:border-t-0 lg:border-l lg:border-white/15 lg:px-8"
              )}
            >
              <div aria-hidden="true" className="select-none lg:mb-6">
                <PromiseVisual kind={visual} />
              </div>

              <div>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-500 ring-1 ring-white/15">
                    <Icon
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={1.75}
                    />
                  </span>
                  <h3 className="font-heading text-lg font-bold tracking-[-0.015em] text-white sm:text-xl">
                    {title}
                  </h3>
                </div>

                <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-green-100">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
