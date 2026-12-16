import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ACCOUNT_NAV } from "@/components/dashboard/nav-config"
import { requireDashboardRole } from "@/lib/dashboard-guard"
import { getEnvironmentLabel } from "@/lib/environment"

export default async function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await requireDashboardRole("passenger", "/account")

  return (
    <DashboardShell
      role="passenger"
      roleLabel="Passenger"
      user={{ name: user.name, email: user.email }}
      nav={ACCOUNT_NAV}
      homeHref="/account"
      environment={getEnvironmentLabel()}
      maxWidthClass="max-w-[1200px]"
    >
      {children}
    </DashboardShell>
  )
}
