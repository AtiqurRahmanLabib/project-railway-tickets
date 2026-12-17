import Image from "next/image"
import { CircleCheck, CreditCard, Smartphone } from "lucide-react"

import { HeroPromises } from "@/components/hero-promises"
import { HeroSearchPanel } from "@/components/hero-search-panel"
import { cn } from "@/lib/utils"

const ENTRANCE = "animate-in fill-mode-both ease-out motion-reduce:animate-none"

// Photograph reused from the register screen: "Bernina Express in Mountains in
// Switzerland" (Pexels photo 16418189), used under the Pexels License.
export function Hero() {
  return (
    <div className="bg-green-700">
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden bg-ink-950"
      >
        <Image
          src="/images/register-hero.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover object-[70%_58%] brightness-[0.64] saturate-[0.86] contrast-[1.04]"
        />

        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink-950/25" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-950/80 via-ink-950/35 to-ink-950/80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_72%_58%_at_50%_44%,rgba(14,36,48,0.42)_0%,rgba(14,36,48,0.18)_60%,transparent_100%)]"
        />
        {/* A carriage-window edge: dark frame, rounded glazing, soft inner shadow. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 -z-10 rounded-[1.75rem] border border-white/15 shadow-[inset_0_0_90px_rgba(14,36,48,0.65)] sm:inset-4 sm:rounded-[2.25rem]"
        />

        <div className="relative z-10 mx-auto flex max-w-[1160px] flex-col items-center px-4 pt-14 pb-40 text-center sm:px-6 sm:pt-20 sm:pb-44 lg:px-8 lg:pt-24 lg:pb-48">
          <div
            className={cn(
              ENTRANCE,
              "fade-in slide-in-from-bottom-2 flex w-full flex-col items-center duration-700"
            )}
          >
            <h1
              id="hero-heading"
              className="max-w-[1000px] font-heading text-[clamp(2.5rem,6.4vw,5.25rem)] leading-[1.02] font-bold tracking-[-0.035em] text-balance text-white [text-shadow:0_2px_24px_rgba(14,36,48,0.35)]"
            >
              <span className="block">Book your train seat</span>{" "}
              <span className="block">in minutes.</span>
            </h1>

            <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-white/90 sm:mt-6 sm:text-lg lg:text-xl">
              Compare intercity trains, see seats in every class, and pay securely. No
              queues at the counter.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 text-sm text-white/80 sm:mt-8">
              <span className="font-medium">Pay with</span>
              <ul
                aria-label="Payment methods"
                className="flex flex-wrap items-center justify-center gap-2"
              >
                <li>
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-ink-950/35 px-3 text-xs font-semibold text-white backdrop-blur-sm">
                    <CreditCard
                      aria-hidden="true"
                      className="size-3.5 text-amber-500"
                    />
                    Cards
                  </span>
                </li>
                <li>
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-ink-950/35 px-3 text-xs font-semibold text-white backdrop-blur-sm">
                    <Smartphone
                      aria-hidden="true"
                      className="size-3.5 text-amber-500"
                    />
                    Mobile banking
                  </span>
                </li>
              </ul>
            </div>

            <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-white/90 sm:gap-x-7">
              <li className="inline-flex items-center gap-1.5">
                <CircleCheck
                  aria-hidden="true"
                  className="size-4 shrink-0 text-amber-500"
                />
                No overbooking, ever
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CircleCheck
                  aria-hidden="true"
                  className="size-4 shrink-0 text-amber-500"
                />
                PNR on confirmed payment
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-28 w-full max-w-[1160px] px-4 sm:px-6 lg:-mt-32 lg:px-8">
        <div
          className={cn(
            ENTRANCE,
            "fade-in slide-in-from-bottom-3 duration-700 delay-150"
          )}
        >
          <HeroSearchPanel />
        </div>
      </div>

      <HeroPromises />
    </div>
  )
}
