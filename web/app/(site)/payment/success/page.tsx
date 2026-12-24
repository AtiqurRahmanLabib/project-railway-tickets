import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Payment successful",
}

type SuccessPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const query = await searchParams
  const status = first(query.status)
  const tranId = first(query.tran_id)

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:pt-12">
      <div className="flex items-center gap-2 mb-6">
        <span className="size-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
          <ArrowRight className="size-5" />
        </span>
        <h1 className="text-xl font-semibold text-foreground">Payment successful</h1>
      </div>

      <p className="mb-6 text-muted-foreground">
        Your payment was completed successfully. Nothing further is needed on your end.
      </p>

      {status && (
        <dl className="mb-8 grid grid-cols-2 gap-x-4 gap-y-2 text-sm leading-5">
          <div>
            <dt className="text-muted-foreground">Gateway status</dt>
            <dd className="text-foreground">{status}</dd>
          </div>
          {tranId && (
            <div>
              <dt className="text-muted-foreground">Transaction reference</dt>
              <dd className="font-mono text-foreground">{tranId}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/account/bookings"
          className="inline-flex items-center justify-center gap-2 rounded-[4px] bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground hover:bg-[#08443f]"
        >
          My bookings
        </Link>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-[4px] border border-border bg-background px-5 py-2.5 text-base font-semibold text-foreground hover:bg-muted"
        >
          Home
        </Link>
      </div>
    </div>
  )
}
