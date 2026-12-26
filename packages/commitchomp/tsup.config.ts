import { defineConfig } from "tsup"

const shared = {
  format: ["esm", "cjs"] as ("esm" | "cjs")[],
  dts: true,
  sourcemap: true,
  clean: false, // `npm run build` empties dist first, so the two builds never race
  target: "es2020",
}

export default defineConfig([
  // framework-free core
  { ...shared, entry: { index: "src/index.ts" } },
  // React entry. The banner makes it work in the Next.js App Router.
  {
    ...shared,
    entry: { react: "src/react/index.tsx" },
    external: ["react", "react-dom"],
    banner: { js: '"use client";' },
  },
])
