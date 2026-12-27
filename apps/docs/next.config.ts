import type { NextConfig } from "next"

// const root = new URL("../..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, "")

const nextConfig: NextConfig = {
  typedRoutes: true,
  // turbopack: {
  //   root
  // }
}

export default nextConfig
