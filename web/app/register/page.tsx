import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthLayout } from "@/components/auth/auth-layout"
import { RegisterForm } from "@/components/auth/register-form"
import { roleHome } from "@/lib/roles"
import { getSessionUser } from "@/lib/session"

export const metadata: Metadata = {
  title: "Create Your Account — Railway Express",
  description: "Create your Railway Express account to book train tickets and manage your journeys.",
}

export default async function RegisterPage() {
  const sessionUser = await getSessionUser()
  if (sessionUser) {
    redirect(roleHome(sessionUser.role))
  }

  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  )
}
