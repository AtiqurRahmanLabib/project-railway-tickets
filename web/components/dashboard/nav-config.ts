import type { DashboardNavItem } from "@/components/dashboard/dashboard-shell"

export const ACCOUNT_NAV: DashboardNavItem[] = [
  { href: "/account", label: "Overview", icon: "dashboard", exact: true },
  { href: "/account/bookings", label: "My bookings", icon: "bookings" },
  { href: "/account/tickets", label: "Tickets", icon: "tickets" },
  { href: "/account/payments", label: "Payments", icon: "payments" },
  { href: "/account/profile", label: "Profile", icon: "profile" },
]

export const ADMIN_NAV: DashboardNavItem[] = [
  { href: "/admin", label: "Overview", icon: "dashboard", exact: true },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/trains", label: "Trains", icon: "trains" },
  { href: "/admin/bookings", label: "Bookings", icon: "bookings" },
  { href: "/admin/payments", label: "Payments", icon: "payments" },
]

export const OPERATOR_NAV: DashboardNavItem[] = [
  { href: "/operator", label: "Overview", icon: "dashboard", exact: true },
  { href: "/operator/trains", label: "Assigned trains", icon: "trains" },
  { href: "/operator/schedules", label: "Schedules", icon: "schedules" },
  { href: "/operator/bookings", label: "Bookings", icon: "bookings" },
  { href: "/operator/passengers", label: "Passengers", icon: "passengers" },
]
