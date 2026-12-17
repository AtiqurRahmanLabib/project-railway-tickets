import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  turbopack: {
    // Pin Turbopack to the `web` app directory so it does not walk up to the
    // repository root and warn about the sibling `package-lock.json`.
    root: process.cwd(),
  },
}

export default nextConfig
