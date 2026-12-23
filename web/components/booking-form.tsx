"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, IdCard, LoaderCircle, Mail, Phone, UserRound } from "lucide-react"

import { createBookingAction } from "@/app/(site)/trips/[trainId]/actions"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const FLOATING_FIELD =
  "flex items-center gap-3 rounded-[6px] border bg-card px-3 py-1.5 transition-colors focus-within:ring-2 focus-within:ring-ring/25"

const FLOATING_INPUT =
  "h-7 rounded-none border-0 bg-transparent p-0 text-base focus-visible:ring-0 aria-invalid:border-0 aria-invalid:ring-0"

const FLOATING_LABEL = "block text-[11px] leading-3 font-medium text-muted-foreground"

const GENDER_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
] as const

type FieldErrors = Record<string, string>

type FloatingFieldProps = Omit<React.ComponentProps<typeof Input>, "id" | "name"> & {
  id: string
  name: string
  label: string
  icon: React.ElementType
  error?: string
  helper?: string
}

function FloatingField({
  id,
  name,
  label,
  icon: Icon,
  error,
  helper,
  className,
  ...props
}: FloatingFieldProps) {
  const describedBy = error ? `${id}-error` : helper ? `${id}-help` : undefined

  return (
    <div className={className}>
      <div
        className={cn(
          FLOATING_FIELD,
          error
            ? "border-destructive focus-within:border-destructive"
            : "border-border hover:border-input focus-within:border-ring"
        )}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className={FLOATING_LABEL}>
            {label}
          </label>
          <Input
            id={id}
            name={name}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={FLOATING_INPUT}
            {...props}
          />
        </div>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs leading-4 text-destructive">
          {error}
        </p>
      ) : helper ? (
        <p id={`${id}-help`} className="mt-1 text-xs leading-4 text-muted-foreground">
          {helper}
        </p>
      ) : null}
    </div>
  )
}

function validateForm(formData: FormData, passengerCount: number): FieldErrors {
  const errors: FieldErrors = {}

  for (let index = 1; index <= passengerCount; index += 1) {
    const fullName = String(formData.get(`passenger${index}FullName`) ?? "").trim()
    if (!fullName) {
      errors[`passenger-${index}-full-name`] =
        "Enter the full name as it appears on the passenger's ID."
    }

    const age = String(formData.get(`passenger${index}Age`) ?? "").trim()
    if (!age) {
      errors[`passenger-${index}-age`] = "Enter the passenger's age."
    } else if (!/^\d+$/.test(age)) {
      errors[`passenger-${index}-age`] = "Enter age as a whole number."
    }
  }

  const email = String(formData.get("contactEmail") ?? "").trim()
  if (!email) {
    errors["contact-email"] = "Enter an email address for the ticket."
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors["contact-email"] = "Enter a valid email address."
  }

  const phone = String(formData.get("contactPhone") ?? "").trim()
  if (!phone) {
    errors["contact-phone"] = "Enter a phone number for the ticket."
  }

  return errors
}

type BookingFormProps = {
  trainId: string
  serviceDate?: string
  fromStationId?: string
  toStationId?: string
  classCode?: string
  passengerCount: number
  isGuest: boolean
  backHref: string
}

type SubmitError = {
  code: string
  detail: string
}

export function BookingForm({
  trainId,
  serviceDate,
  fromStationId,
  toStationId,
  classCode,
  passengerCount,
  isGuest,
  backHref,
}: BookingFormProps) {
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [bookingId, setBookingId] = React.useState<string | null>(null)
  const [bookingStatus, setBookingStatus] = React.useState("unpaid")
  const [submitError, setSubmitError] = React.useState<SubmitError | null>(null)

  function clearError(fieldId: string) {
    setErrors((current) => {
      if (!(fieldId in current)) return current
      const next = { ...current }
      delete next[fieldId]
      return next
    })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const formData = new FormData(event.currentTarget)
    const nextErrors = validateForm(formData, passengerCount)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSubmitError(null)
      setBookingId(null)
      const firstInvalidId = Object.keys(nextErrors)[0]
      requestAnimationFrame(() => {
        document.getElementById(firstInvalidId)?.focus()
      })
      return
    }

    setErrors({})
    setSubmitError(null)
    setBookingId(null)
    setIsSubmitting(true)

    const passengers = Array.from({ length: passengerCount }, (_, offset) => {
      const index = offset + 1
      const gender = String(formData.get(`passenger${index}Gender`) ?? "").trim()
      const idNumber = String(formData.get(`passenger${index}IdNumber`) ?? "").trim()
      return {
        fullName: String(formData.get(`passenger${index}FullName`) ?? "").trim(),
        age: Number(String(formData.get(`passenger${index}Age`) ?? "").trim()),
        ...(gender ? { gender } : {}),
        ...(idNumber ? { idNumber } : {}),
      }
    })

    try {
      const result = await createBookingAction({
        trainId,
        serviceDate,
        fromStationId,
        toStationId,
        classCode,
        contact: {
          email: String(formData.get("contactEmail") ?? "").trim(),
          phone: String(formData.get("contactPhone") ?? "").trim(),
        },
        passengers,
      })

      if (!result.ok) {
        setSubmitError({ code: result.error.code, detail: result.error.detail })
        return
      }

      setBookingId(result.bookingId)
      setBookingStatus(result.status)
    } catch {
      setSubmitError({
        code: "REQUEST_FAILED",
        detail: "We could not save your booking right now. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      aria-label="Passenger details"
      noValidate
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {isGuest ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-secondary/60 px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">Booking as a guest</p>
            <p className="mt-0.5 text-sm leading-5 text-muted-foreground">
              Log in to use saved travellers and find this booking later in My bookings.
            </p>
          </div>
          <Link
            href="/sign-in"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 rounded-[4px] border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-secondary"
            )}
          >
            Log in
          </Link>
        </div>
      ) : null}

      {Array.from({ length: passengerCount }, (_, offset) => {
        const index = offset + 1
        const fullNameId = `passenger-${index}-full-name`
        const ageId = `passenger-${index}-age`
        const genderName = `passenger${index}Gender`
        const idNumberId = `passenger-${index}-id-number`
        const hasError = Boolean(errors[fullNameId] || errors[ageId])

        return (
          <fieldset
            key={index}
            className={cn(
              "rounded-lg border bg-card p-4 sm:p-5",
              hasError ? "border-destructive" : "border-border"
            )}
          >
            <legend className="sr-only">Passenger {index}</legend>

            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-lg leading-6 font-semibold text-card-foreground">
                Passenger {index}
              </h2>
              {index === 1 ? (
                <span className="text-xs font-medium text-muted-foreground">Lead passenger</span>
              ) : null}
            </div>

            <div className="mt-3 space-y-3">
              <FloatingField
                id={fullNameId}
                name={`passenger${index}FullName`}
                label="Full name (as on ID)"
                icon={UserRound}
                type="text"
                autoComplete={index === 1 ? "name" : "off"}
                error={errors[fullNameId]}
                onChange={() => clearError(fullNameId)}
              />

              <div className="grid gap-3 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)]">
                <FloatingField
                  id={ageId}
                  name={`passenger${index}Age`}
                  label="Age"
                  icon={UserRound}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  error={errors[ageId]}
                  onChange={() => clearError(ageId)}
                />

                <fieldset>
                  <legend className={FLOATING_LABEL}>Gender</legend>
                  <div className="mt-1.5 grid h-10 grid-cols-3 gap-1 rounded-[6px] bg-secondary/70 p-1">
                    {GENDER_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        className="flex cursor-pointer items-center justify-center rounded-[4px] text-sm font-medium text-muted-foreground transition-colors outline-none has-[:checked]:bg-card has-[:checked]:text-foreground has-[:checked]:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40"
                      >
                        <input
                          type="radio"
                          name={genderName}
                          value={option.value}
                          className="sr-only"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <FloatingField
                id={idNumberId}
                name={`passenger${index}IdNumber`}
                label="NID or birth registration number"
                icon={IdCard}
                type="text"
                autoComplete="off"
                helper="Optional."
              />
            </div>
          </fieldset>
        )
      })}

      <div className="space-y-3 rounded-lg border border-border bg-card p-4 sm:p-5">
        <div>
          <h2 className="font-heading text-lg leading-6 font-semibold text-card-foreground">
            Contact for the ticket
          </h2>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            Used for ticket delivery and service messages.
          </p>
        </div>

        <div className="space-y-3">
          <FloatingField
            id="contact-phone"
            name="contactPhone"
            label="Mobile number"
            icon={Phone}
            type="tel"
            autoComplete="tel"
            error={errors["contact-phone"]}
            onChange={() => clearError("contact-phone")}
          />

          <FloatingField
            id="contact-email"
            name="contactEmail"
            label="Email for the ticket"
            icon={Mail}
            type="email"
            autoComplete="email"
            error={errors["contact-email"]}
            onChange={() => clearError("contact-email")}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={backHref}
          className="inline-flex h-11 items-center gap-2 rounded-[4px] px-2 text-sm font-semibold text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back
        </Link>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 gap-2 rounded-[4px] bg-primary px-6 text-[15px] font-semibold text-primary-foreground shadow-none hover:bg-[#08443f] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Saving booking…
            </>
          ) : (
            <>
              Continue to review
              <ArrowRight aria-hidden="true" className="size-4" />
            </>
          )}
        </Button>

        {bookingId ? (
          <p role="status" className="w-full text-sm leading-5 text-foreground">
            Booking saved with status <span className="font-medium">{bookingStatus}</span>. Booking
            ID: <span className="font-mono">{bookingId}</span>.{" "}
            <Link
              href="/account/bookings"
              className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none hover:text-[#08443f] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              View my bookings
            </Link>
          </p>
        ) : null}

        {submitError ? (
          <p role="alert" className="w-full text-sm leading-5 text-destructive">
            {submitError.detail}
            {submitError.code === "UNAUTHENTICATED" ? (
              <>
                {" "}
                <Link
                  href="/sign-in"
                  className="rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Sign in
                </Link>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </form>
  )
}
