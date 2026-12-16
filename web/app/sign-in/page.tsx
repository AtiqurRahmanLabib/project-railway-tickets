import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthLayout } from "@/components/auth/auth-layout"
import { SignInForm } from "@/components/auth/sign-in-form"
import { roleHome, safeNextPath } from "@/lib/roles"
import { getSessionUser } from "@/lib/session"

export const metadata: Metadata = {
  title: "Sign In — Railway Express",
  description: "Sign in to your Railway Express account to manage bookings and tickets.",
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const sessionUser = await getSessionUser()
  if (sessionUser) {
    redirect(roleHome(sessionUser.role))
  }

  const params = await searchParams
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next
  const nextPath = safeNextPath(rawNext)

  return (
    <AuthLayout formId="sign-in-form" skipLabel="Skip to sign-in form">
      <SignInForm nextPath={nextPath} />
    </AuthLayout>
  )
}
