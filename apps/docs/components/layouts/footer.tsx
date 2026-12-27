import { SITE } from "@/lib/site"
import type { Route } from "next"
import Link from "next/link"

export const FOOTER_LINKS = {
  creator: { label: "Akkal Dhami", href: "https://www.akkal.me" },
  github: { label: "GitHub", href: SITE.repo },
  npm: { label: "npm", href: "https://npmx.dev/package/commitchomp" },
} as const

function FooterLink({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href as Route}
      target="_blank"
      rel="noopener noreferrer"
      className="text-foreground underline decoration-muted-foreground underline-offset-4 hover:decoration-foreground"
    >
      {label}
    </Link>
  )
}

export function Footer() {
  return (
    <footer className="bg-background">
      <p className="mx-auto w-full max-w-2xl px-4 py-8 text-center text-sm leading-6 text-balance text-muted-foreground">
        © {new Date().getFullYear()} {SITE.name} · Built by{" "}
        <FooterLink {...FOOTER_LINKS.creator} />. Source code on{" "}
        <FooterLink {...FOOTER_LINKS.github} />, package on{" "}
        <FooterLink {...FOOTER_LINKS.npm} />.
      </p>
    </footer>
  )
}
