"use client"

import { useRouter } from "next/navigation"

import { SiteHeader, type SessionUser } from "@/components/site-header"
import { authClient } from "@/lib/auth-client"

export function SiteHeaderWithSession({ user }: { user: SessionUser | null }) {
  const router = useRouter()

  async function handleSignOut() {
    try {
      await authClient.signOut()
    } finally {
      router.push("/")
      router.refresh()
    }
  }

  return <SiteHeader user={user} onSignOut={handleSignOut} />
}
