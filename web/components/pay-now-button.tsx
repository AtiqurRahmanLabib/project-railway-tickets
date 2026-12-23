"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"

type PayNowButtonProps = {
  amountLabel?: string
}

/**
 * Payment gateway initiation is not implemented yet. The control is present so
 * the review page is complete, and it states plainly that no charge is made.
 */
export function PayNowButton({ amountLabel }: PayNowButtonProps) {
  const [message, setMessage] = React.useState<string | null>(null)

  return (
    <div>
      <Button
        type="button"
        aria-describedby="pay-now-note"
        onClick={() =>
          setMessage("No payment was started. Your booking is saved and remains unpaid.")
        }
        className="flex h-12 w-full items-center justify-between gap-3 rounded-[4px] bg-primary px-5 text-left text-base font-semibold text-primary-foreground shadow-none transition-colors duration-150 hover:bg-[#08443f] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
      >
        <span>Pay Now</span>
        {amountLabel ? (
          <span className="font-mono text-sm font-medium tabular-nums">{amountLabel}</span>
        ) : null}
      </Button>
      {message ? (
        <p role="status" className="mt-3 text-sm leading-5 font-medium text-foreground">
          {message}
        </p>
      ) : null}
    </div>
  )
}
