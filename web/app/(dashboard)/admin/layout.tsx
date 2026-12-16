import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ADMIN_NAV } from "@/components/dashboard/nav-config"
import { requireDashboardRole } from "@/lib/dashboard-guard"
import { getEnvironmentLabel } from "@/lib/environment"

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await requireDashboardRole("admin", "/admin")

  return (
    <DashboardShell
      role="admin"
      roleLabel="Admin"
      user={{ name: user.name, email: user.email }}
      nav={ADMIN_NAV}
      homeHref="/admin"
      environment={getEnvironmentLabel()}
      maxWidthClass="max-w-[1440px]"
    >
      {children}
    </DashboardShell>
  )
}
