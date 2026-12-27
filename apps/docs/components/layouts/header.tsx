import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "./theme-toggle"
import { SITE } from "@/lib/site"
import Link from "next/link"

export function Header() {
  return (
    <header className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-4">
      <Link href={"/"} className="flex items-center gap-2">
        <Logo className="size-8" />
        <span className="text-2xl font-medium">{SITE.name}</span>
      </Link>

      <ThemeToggle />
    </header>
  )
}
