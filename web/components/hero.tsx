import Image from "next/image"
import Link from "next/link"
import { TrainFront } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const ENTRANCE = "animate-in fill-mode-both ease-out motion-reduce:animate-none"

// Photograph: "Empty Train Station Platform at Sunrise" by Oleksiy, Pexels
// (https://www.pexels.com/photo/34879718/), used under the Pexels License.
export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-background lg:h-[calc(100svh-73px)] lg:max-h-[820px] lg:min-h-[660px]"
    >
      <div className="absolute inset-0 -z-10 bg-secondary">
        <Image
          src="/images/hero-train.jpg"
          alt="An empty railway platform at sunrise, rails running toward the horizon under a steel canopy"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[26%_52%] dark:brightness-90 dark:saturate-90 lg:object-[60%_center]"
        />

        {/* Mobile: the photograph settles into the page beneath the copy. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-background from-52% via-background/90 via-66% to-background/10 lg:hidden"
        />

        {/* Desktop: the canvas opens from the left so the copy always sits on paper. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-gradient-to-r from-background from-36% via-background/90 via-52% to-transparent to-74% lg:block"
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent"
        />
      </div>

      <div className="mx-auto flex min-h-[calc(100svh-64px)] w-full max-w-[1200px] flex-col justify-end px-4 pt-16 pb-14 md:px-6 md:pt-20 md:pb-16 lg:h-full lg:min-h-0 lg:justify-center lg:px-8 lg:pt-24 lg:pb-24 xl:px-10">
        <div className="max-w-[34rem]">
          <h1
            id="hero-heading"
            className={cn(
              "font-heading text-[clamp(2.5rem,4.4vw,4rem)] leading-[1.02] font-bold tracking-[-0.03em] text-foreground",
              ENTRANCE,
              "fade-in slide-in-from-bottom-2 duration-700"
            )}
          >
            Your Journey,
            <br />
            Your Way.
          </h1>

          <p
            className={cn(
              "mt-6 max-w-[46ch] text-[17px] leading-[1.65] text-muted-foreground md:text-lg",
              ENTRANCE,
              "fade-in slide-in-from-bottom-2 duration-700 delay-100"
            )}
          >
            Book your train tickets effortlessly and enjoy a comfortable journey.
          </p>

          <div
            className={cn(
              "mt-9 flex flex-col gap-3 sm:flex-row sm:items-center",
              ENTRANCE,
              "fade-in slide-in-from-bottom-2 duration-700 delay-200"
            )}
          >
            <Link
              href="/trains"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 gap-2 px-6 text-[15px] font-semibold transition-transform duration-150 hover:-translate-y-0.5"
              )}
            >
              <TrainFront aria-hidden="true" className="size-4" />
              Explore Trains
            </Link>

            <Link
              href="/account/bookings"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 border-input bg-card px-6 text-[15px] font-semibold hover:bg-secondary"
              )}
            >
              My Bookings
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
