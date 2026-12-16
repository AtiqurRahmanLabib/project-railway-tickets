import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OPERATOR_NAV } from "@/components/dashboard/nav-config"
import { requireDashboardRole } from "@/lib/dashboard-guard"
import { getEnvironmentLabel } from "@/lib/environment"

export default async function OperatorLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await requireDashboardRole("operator", "/operator")

  return (
    <DashboardShell
      role="operator"
      roleLabel="Operator"
      user={{ name: user.name, email: user.email }}
      nav={OPERATOR_NAV}
      homeHref="/operator"
      environment={getEnvironmentLabel()}
      maxWidthClass="max-w-[1440px]"
    >
      {children}
    </DashboardShell>
  )
}
