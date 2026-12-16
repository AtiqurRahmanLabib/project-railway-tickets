"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeft,
  CalendarClock,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Ticket,
  TrainFront,
  UserRound,
  UserCheck,
  Users,
  X,
} from "lucide-react"

import { BrandMark } from "@/components/brand-mark"
import { SignOutButton } from "@/components/dashboard/sign-out-button"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type DashboardIconName =
  | "dashboard"
  | "bookings"
  | "tickets"
  | "payments"
  | "profile"
  | "users"
  | "trains"
  | "schedules"
  | "passengers"

export type DashboardNavItem = {
  href: string
  label: string
  icon: DashboardIconName
  exact?: boolean
}

const ICONS: Record<
  DashboardIconName,
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>
> = {
  dashboard: LayoutDashboard,
  bookings: ClipboardList,
  tickets: Ticket,
  payments: CreditCard,
  profile: UserRound,
  users: Users,
  trains: TrainFront,
  schedules: CalendarClock,
  passengers: UserCheck,
}

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function isActive(pathname: string, item: DashboardNavItem) {
  if (item.exact) {
    return pathname === item.href
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters = parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
  return (letters || "?").toUpperCase()
}

function NavLinks({
  nav,
  pathname,
  onNavigate,
}: {
  nav: DashboardNavItem[]
  pathname: string
  onNavigate?: () => void
}) {
  return (
    <ul className="flex flex-col gap-1">
      {nav.map((item) => {
        const Icon = ICONS[item.icon]
        const active = isActive(pathname, item)

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150",
                FOCUS_RING,
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary"
                />
              )}
              <Icon aria-hidden="true" className="size-[18px] shrink-0" />
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Brand({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-2.5 rounded-md", FOCUS_RING)}
      aria-label="Railway Express — dashboard home"
    >
      <BrandMark className="h-4 w-8 text-primary" />
      <span className="font-heading text-[15px] font-semibold tracking-[-0.01em] text-foreground">
        Railway Express
      </span>
    </Link>
  )
}

function EnvironmentBadge({ label }: { label: string | null }) {
  if (!label) return null
  return (
    <span className="inline-flex items-center rounded-full border border-amber-500/50 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-foreground uppercase">
      {label}
    </span>
  )
}

export function DashboardShell({
  role,
  roleLabel,
  user,
  nav,
  homeHref,
  environment,
  maxWidthClass = "max-w-[1440px]",
  children,
}: {
  role: string
  roleLabel: string
  user: { name: string; email: string }
  nav: DashboardNavItem[]
  homeHref: string
  environment: string | null
  maxWidthClass?: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  React.useEffect(() => {
    if (!mobileOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false)
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen])

  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[264px_minmax(0,1fr)]" data-role={role}>
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to dashboard content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Brand href={homeHref} />
        </div>

        <div className="px-5 pt-5 pb-3">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {roleLabel} workspace
          </p>
        </div>

        <nav aria-label={`${roleLabel} dashboard`} className="flex-1 overflow-y-auto px-3 pb-4">
          <NavLinks nav={nav} pathname={pathname} />
        </nav>

        <div className="border-t border-border p-3">
          <Link
            href="/"
            className={cn(
              "flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground",
              FOCUS_RING
            )}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Public site
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-10 lg:hidden"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
              aria-controls="dashboard-mobile-nav"
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Menu aria-hidden="true" className="size-5" />
              )}
            </Button>

            <div className="lg:hidden">
              <Brand href={homeHref} />
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <EnvironmentBadge label={environment} />
              <span className="hidden rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-secondary-foreground uppercase sm:inline-flex">
                {roleLabel}
              </span>
              <div className="hidden items-center gap-2.5 md:flex">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-[11px] font-semibold text-accent-foreground"
                >
                  {initialsOf(user.name)}
                </span>
                <div className="min-w-0 max-w-[15rem]">
                  <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <SignOutButton className="h-9 px-2.5 text-muted-foreground hover:text-foreground" />
            </div>
          </div>

          {mobileOpen && (
            <div
              id="dashboard-mobile-nav"
              className="animate-in fade-in slide-in-from-top-1 border-t border-border bg-background duration-150 motion-reduce:animate-none lg:hidden"
            >
              <div className="px-4 py-3 sm:px-6">
                <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  {roleLabel} workspace
                </p>
                <nav aria-label={`${roleLabel} dashboard mobile`}>
                  <NavLinks nav={nav} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                </nav>
                <div className="mt-2 border-t border-border pt-2">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Public site
                  </Link>
                </div>
                <div className="mt-2 flex items-center gap-2.5 border-t border-border px-3 pt-3 md:hidden">
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-[11px] font-semibold text-accent-foreground"
                  >
                    {initialsOf(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </header>

        <main
          id="dashboard-content"
          tabIndex={-1}
          className={cn("mx-auto w-full flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8", maxWidthClass)}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
