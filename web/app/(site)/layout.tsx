import { SiteHeaderWithSession } from "@/components/site-header-with-session"
import { getSessionUser } from "@/lib/session"

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const sessionUser = await getSessionUser()

  return (
    <>
      <SiteHeaderWithSession
        user={
          sessionUser
            ? {
                name: sessionUser.name,
                email: sessionUser.email,
                role: sessionUser.role,
              }
            : null
        }
      />
      <main id="main-content" tabIndex={-1} className="outline-none">
        {children}
      </main>
    </>
  )
}
