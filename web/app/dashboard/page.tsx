import { redirect } from "next/navigation"

import { roleHome } from "@/lib/roles"
import { getSessionUser } from "@/lib/session"

export default async function DashboardRedirectPage() {
  const user = await getSessionUser()
  if (!user) {
    redirect("/sign-in?next=%2Fdashboard")
  }
  redirect(roleHome(user.role))
}
