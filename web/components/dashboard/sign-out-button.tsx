"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)

  async function handleSignOut() {
    setLoading(true)
    try {
      await authClient.signOut()
    } finally {
      setLoading(false)
      router.push("/")
      router.refresh()
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleSignOut}
      disabled={loading}
      aria-busy={loading}
      className={className}
    >
      <LogOut aria-hidden="true" className="size-4" />
      {loading ? "Signing out…" : "Sign out"}
    </Button>
  )
}
