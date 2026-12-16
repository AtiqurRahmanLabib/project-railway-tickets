"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase"

const PASSWORD_TOGGLE_CLASS =
  "absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-[4px] text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"

export function SignInForm({ nextPath }: { nextPath?: string | null }) {
  const router = useRouter()
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const formData = new FormData(event.currentTarget)
    const email = (formData.get("email") as string).trim()
    const password = formData.get("password") as string

    if (!email || !password) {
      return setError("Enter your email address and password.")
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError("Please enter a valid email address.")
    }

    setLoading(true)
    try {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      })

      if (signInError) {
        setError(signInError.message || "Unable to sign in with those details.")
        return
      }

      router.push(nextPath || "/dashboard")
      router.refresh()
    } catch {
      setError("Unable to sign in right now. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[520px] rounded-lg border border-border bg-card p-6 sm:p-8 lg:p-10">
      <h1 className="font-heading text-3xl leading-tight font-bold tracking-[-0.02em] text-card-foreground">
        Welcome Back
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Sign in to manage your journeys and tickets.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-[4px] border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[13px] leading-5 text-destructive"
        >
          {error}
        </div>
      )}

      <form
        id="sign-in-form"
        tabIndex={-1}
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 outline-none"
      >
        <div>
          <label htmlFor="sign-in-email" className={LABEL_CLASS}>
            Email address
          </label>
          <Input
            id="sign-in-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="sign-in-password" className={LABEL_CLASS}>
            Password
          </label>
          <div className="relative">
            <Input
              id="sign-in-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              aria-controls="sign-in-password"
              className={PASSWORD_TOGGLE_CLASS}
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="size-[18px]" />
              ) : (
                <Eye aria-hidden="true" className="size-[18px]" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="h-12 w-full gap-2 rounded-[4px] text-[15px] font-semibold"
        >
          {loading ? "Signing In…" : "Sign In"}
          {!loading && <ArrowRight aria-hidden="true" className="size-4" />}
        </Button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-[13px] text-muted-foreground">
        New to Railway Express?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary underline-offset-2 hover:underline"
        >
          Create an account
        </Link>
      </div>
    </div>
  )
}
