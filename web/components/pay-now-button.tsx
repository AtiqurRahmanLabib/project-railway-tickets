"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"

type InitPaymentResult = {
  ok: boolean
  data?: { url?: string }
  error?: { status: number; detail: string }
}

type PayNowButtonProps = {
  amountLabel?: string
  onInit?: () => Promise<InitPaymentResult>
}

/**
 * Starts a payment session by calling the server-side payment/init API. The
 * actual charge happens on the gateway; clicking here only initiates payment
 * and never charges the card directly.
 */
export function PayNowButton({ amountLabel, onInit }: PayNowButtonProps) {
  const [message, setMessage] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  const handleClick = async () => {
    if (!onInit) {
      setMessage("Payment initiation is not available right now.")
      return
    }

    setPending(true)
    setMessage(null)

    try {
      const result = await onInit()

      if (result.ok && result.data?.url) {
        window.location.href = result.data.url
        return
      }

      setMessage(
        result.error?.detail ||
          "We could not start the payment. Your booking remains unpaid."
      )
    } catch {
      setMessage("We could not start the payment. Your booking remains unpaid.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div>
      <Button
        type="button"
        disabled={pending}
        onClick={handleClick}
        className="flex h-12 w-full items-center justify-between gap-3 rounded-[4px] bg-primary px-5 text-left text-base font-semibold text-primary-foreground shadow-none transition-colors duration-150 hover:bg-[#08443f] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
      >
        {pending ? "Starting payment…" : "Pay Now"}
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
