"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "@base-ui/react/menu"
import { ChevronDown, LogOut, Menu as MenuIcon, UserRound, X } from "lucide-react"

import { BrandMark } from "@/components/brand-mark"
import { Button, buttonVariants } from "@/components/ui/button"
import type { Role } from "@/lib/roles"
import { roleHome } from "@/lib/roles"
import { cn } from "@/lib/utils"

/** The signed-in person, as far as the header needs to know. */
export type SessionUser = {
  name: string
  email: string
  role?: Role
  /** Optional override; otherwise derived from `name`. */
  initials?: string
}

type SiteHeaderProps = {
  /** `null` (the default) renders the guest header. */
  user?: SessionUser | null
  /** Called from the profile menu and the mobile menu. */
  onSignOut?: () => void
}

type SiteUser = SessionUser | null

const NAV_ITEMS = [
  { href: "/", label: "Home", authOnly: false },
  { href: "/dashboard", label: "Dashboard", authOnly: true },
  { href: "/search", label: "Trains", authOnly: false },
  { href: "/account/bookings", label: "My bookings", authOnly: false },
] as const

function visibleNavItems(user: SiteUser) {
  return NAV_ITEMS.filter((item) => !item.authOnly || user)
}

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

function initialsOf(user: SessionUser) {
  if (user.initials) {
    return user.initials.slice(0, 2).toUpperCase()
  }

  const parts = user.name.trim().split(/\s+/).filter(Boolean)
  const letters = parts.slice(0, 2).map((part) => part[0]).join("")

  return (letters || "?").toUpperCase()
}

function profileHref(user: SessionUser) {
  if (user.role === "admin" || user.role === "operator") {
    return roleHome(user.role)
  }
  return "/account/profile"
}

function Avatar({ user }: { user: SessionUser }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-[11px] font-semibold text-accent-foreground"
    >
      {initialsOf(user)}
    </span>
  )
}

function ProfileMenu({
  user,
  onSignOut,
}: {
  user: SessionUser
  onSignOut?: () => void
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Account menu"
        className={cn(
          "group flex h-10 items-center gap-2 rounded-lg pr-2 pl-1.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary aria-expanded:bg-secondary",
          FOCUS_RING
        )}
      >
        <Avatar user={user} />
        <span className="hidden max-w-[14ch] truncate lg:block">{user.name}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-transform duration-150 group-aria-expanded:rotate-180"
        />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50">
          <Menu.Popup
            className={cn(
              "min-w-60 origin-(--transform-origin) rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-[0_12px_32px_rgb(14_36_48/0.18)]",
              "transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              "data-[ending-style]:scale-95 data-[ending-style]:opacity-0"
            )}
          >
            <div className="px-2.5 py-2">
              <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            </div>

            <Menu.Separator className="my-1 h-px bg-border" />

            <Menu.LinkItem
              render={<Link href={profileHref(user)} />}
              className="flex cursor-default items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-foreground outline-none select-none transition-colors duration-150 hover:bg-secondary focus:bg-secondary"
            >
              <UserRound aria-hidden="true" className="size-4 text-muted-foreground" />
              Profile
            </Menu.LinkItem>

            <Menu.Item
              onClick={() => onSignOut?.()}
              className="flex cursor-default items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-foreground outline-none select-none transition-colors duration-150 hover:bg-secondary focus:bg-secondary"
            >
              <LogOut aria-hidden="true" className="size-4 text-muted-foreground" />
              Sign out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function MobileNav({
  pathname,
  user,
  onSignOut,
  onClose,
}: {
  pathname: string
  user: SiteUser
  onSignOut?: () => void
  onClose: () => void
}) {
  return (
    <div
      id="site-nav-mobile"
      className="animate-in fade-in slide-in-from-top-1 border-t border-border bg-background duration-150 motion-reduce:animate-none md:hidden"
    >
      <nav aria-label="Primary" className="mx-auto max-w-[1200px] px-4 py-2">
        <ul className="flex flex-col">
          {visibleNavItems(user).map((item) => {
            const active = isActivePath(pathname, item.href)

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center border-l-2 py-2.5 pl-3 text-base transition-colors duration-150",
                    "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    active
                      ? "border-primary font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mx-auto max-w-[1200px] border-t border-border px-4 py-4">
        {user ? (
          <>
            <div className="flex items-center gap-3">
              <Avatar user={user} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-1">
              <Link
                href={profileHref(user)}
                onClick={onClose}
                className="flex min-h-11 items-center gap-2.5 rounded-md px-2 text-sm text-foreground transition-colors duration-150 hover:bg-secondary"
              >
                <UserRound aria-hidden="true" className="size-4 text-muted-foreground" />
                Profile
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onSignOut?.()
                }}
                className="flex min-h-11 items-center gap-2.5 rounded-md px-2 text-left text-sm text-foreground transition-colors duration-150 hover:bg-secondary"
              >
                <LogOut aria-hidden="true" className="size-4 text-muted-foreground" />
                Sign out
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              href="/sign-in"
              onClick={onClose}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 w-full")}
            >
              Sign in
            </Link>
            <Link
              href="/register"
              onClick={onClose}
              className={cn(buttonVariants({ size: "lg" }), "h-11 w-full")}
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export function SiteHeader({ user = null, onSignOut }: SiteHeaderProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  function closeMobileNav() {
    setMobileOpen(false)
  }

  React.useEffect(() => {
    if (!mobileOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 md:h-[72px] md:gap-8 md:px-6 lg:px-8 xl:px-10">
          <Link
            href="/"
            onClick={closeMobileNav}
            aria-label="Railway Express — home"
            className={cn("group flex items-center gap-2.5 rounded-md", FOCUS_RING)}
          >
            <BrandMark className="h-4 w-8" />
            <span className="font-heading text-[15px] font-semibold tracking-[-0.01em] text-foreground transition-colors duration-150 group-hover:text-primary md:text-base">
              Railway Express
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden self-stretch gap-1 md:flex">
            {visibleNavItems(user).map((item) => {
              const active = isActivePath(pathname, item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center px-3 text-sm font-medium transition-colors duration-150",
                    "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    "after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors after:duration-150",
                    active
                      ? "text-foreground after:bg-primary"
                      : "text-muted-foreground after:bg-transparent hover:text-foreground hover:after:bg-border"
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-2 md:flex">
            {user ? (
              <ProfileMenu user={user} onSignOut={onSignOut} />
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "h-10 px-3 text-muted-foreground hover:text-foreground"
                  )}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon-lg"
            className="ml-auto size-11 text-foreground md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="site-nav-mobile"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <MenuIcon aria-hidden="true" className="size-5" />
            )}
          </Button>
        </div>

        {mobileOpen ? (
          <MobileNav
            pathname={pathname}
            user={user}
            onSignOut={onSignOut}
            onClose={closeMobileNav}
          />
        ) : null}
      </header>
    </>
  )
}
