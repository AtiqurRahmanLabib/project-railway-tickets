"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"


const LABEL_CLASS =
"mb-1.5 block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase"

const PASSWORD_TOGGLE_CLASS =
"absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-[4px] text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"

function GoogleIcon() {
  return (
    <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 24 24"
    className="size-[18px] shrink-0"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.83Z"
        />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
        />
    </svg>
  )
}

function PasswordToggle({
  visible,
  onToggle,
  controls,
  label,
}: {
  visible: boolean
  onToggle: () => void
  controls: string
  label: string
}) {
  return (
    <button
    type="button"
    onClick={onToggle}
    aria-label={visible ? `Hide ${label}` : `Show ${label}`}
    aria-pressed={visible}
    aria-controls={controls}
    className={PASSWORD_TOGGLE_CLASS}
    >
      {visible ? (
        <EyeOff aria-hidden="true" className="size-[18px]" />
      ) : (
        <Eye aria-hidden="true" className="size-[18px]" />
      )}
    </button>
  )
}

export function RegisterForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)

 const [error, setError] = React.useState<string | null>(null)
const [loading, setLoading] = React.useState(false)

async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault()
  setError(null)

  const formData = new FormData(event.currentTarget)

  const fullName = (formData.get("fullName") as string).trim()
  const email = (formData.get("email") as string).trim()
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string
  const terms = formData.get("terms") === "on"

  if (!fullName || !email || !password) {
    return setError("Please fill in all required fields.")
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return setError("Please enter a valid email address.")
  }
  if (password.length < 8) {
    return setError("Password must be at least 8 characters.")
  }
  if (password !== confirmPassword) {
    return setError("Passwords do not match.")
  }
  if (!terms) {
    return setError("You must accept the terms to continue.")
  }

  setLoading(true)
  try {
    const { data, error } = await authClient.signUp.email({
      name: fullName,
      email,
      password,
    })

    if (error) {
      setError(error.message || "Something went wrong.")
      return
    }

    if (data) {
      router.push("/")
      router.refresh()
    }
  } catch {
    setError("Unable to create your account right now. Please try again.")
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="w-full max-w-[520px] rounded-lg border border-border bg-card p-6 sm:p-8 lg:p-10">
      <h1 className="font-heading text-3xl leading-tight font-bold tracking-[-0.02em] text-card-foreground">
        Create Your Account
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Start your journey with Railway Express.
      </p>

      <Button
        type="button"
        variant="outline"
        className="mt-6 h-11 w-full gap-2.5 rounded-[4px] border-border bg-card text-sm font-medium text-foreground hover:bg-secondary"
      >
        <GoogleIcon />
        Continue with Google
      </Button>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        or
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-[4px] border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[13px] leading-5 text-destructive"
        >
          {error}
        </div>
      )}

      <form
        id="register-form"
        tabIndex={-1}
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4 outline-none"
      >
        <div>
          <label htmlFor="full-name" className={LABEL_CLASS}>
            Full name
          </label>
          <Input
            id="full-name"
            name="fullName"
            type="text"
            autoComplete="name"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
          <div>
            <label htmlFor="email" className={LABEL_CLASS}>
              Email address
            </label>
            <Input id="email" name="email" type="email" autoComplete="email" />
          </div>

          <div>
            <label htmlFor="phone" className={LABEL_CLASS}>
              Phone number
            </label>
            <Input id="phone" name="phone" type="tel" autoComplete="tel" />
          </div>
        </div>

        <div>
          <label htmlFor="password" className={LABEL_CLASS}>
            Password
          </label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="pr-11"
            />
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((visible) => !visible)}
              controls="password"
              label="password"
            />
          </div>
        </div>

        <div>
          <label htmlFor="confirm-password" className={LABEL_CLASS}>
            Confirm password
          </label>
          <div className="relative">
            <Input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              className="pr-11"
            />
            <PasswordToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((visible) => !visible)}
              controls="confirm-password"
              label="confirm password"
            />
          </div>
        </div>

        <div className="flex min-h-11 items-center gap-2.5 pt-0.5">
          <input
            id="terms"
            name="terms"
            type="checkbox"
            className="size-4 shrink-0 cursor-pointer accent-primary"
          />
          <label
            htmlFor="terms"
            className="cursor-pointer text-[13px] leading-5 text-muted-foreground"
          >
            I agree to the{" "}
            <Link
              href="/legal/terms"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link
              href="/legal/privacy"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </label>
        </div>

        <Button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="h-12 w-full gap-2 rounded-[4px] text-[15px] font-semibold"
        >
          {loading ? "Creating Account…" : "Create Account"}
          {!loading && <ArrowRight aria-hidden="true" className="size-4" />}
        </Button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-[13px] text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-primary underline-offset-2 hover:underline"
        >
          Sign In
        </Link>
      </div>
    </div>
  )
}
