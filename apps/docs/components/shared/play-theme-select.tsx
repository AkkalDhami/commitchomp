"use client"

import type { ThemeName } from "commitchomp"
import type { Route } from "next"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ThemeSelect } from "./theme-select"

export function PlayThemeSelect({ value }: { value: ThemeName }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return (
    <ThemeSelect
      value={value}
      onChange={(theme) => {
        const query = new URLSearchParams(searchParams)
        query.set("theme", theme)
        router.replace(`${pathname}?${query}` as Route, { scroll: false })
      }}
    />
  )
}
