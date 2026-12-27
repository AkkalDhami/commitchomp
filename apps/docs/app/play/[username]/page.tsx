import { PlayThemeSelect } from "@/components/shared/play-theme-select"
import { buttonVariants } from "@/components/ui/button"
import { Container } from "@/components/ui/container"
import { Heading } from "@/components/ui/heading"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { parseTheme, parseYear, validUser } from "@/lib/params"
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  ArrowRightIcon,
} from "@phosphor-icons/react/ssr"
import { CommitChomp } from "commitchomp/react"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function Play({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>
  searchParams: Promise<{ theme?: string; year?: string }>
}) {
  const { username } = await params
  if (!validUser(username)) notFound()
  const { theme, year } = await searchParams

  return (
    <Container className="space-y-8 max-w-3xl py-6">
      <Link
        href="/"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon size={24} className="size-4" /> Make your own
      </Link>

      <header className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://github.com/${username}.png?size=116`}
            alt={username}
            width={56}
            height={56}
            className="size-16 rounded-full border"
          />
          <div className="space-y-3">
            <Heading as="h1">{username}</Heading>
            <p className="text-sm text-muted-foreground">
              Eat every commit without biting yourself.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <PlayThemeSelect value={parseTheme(theme)} />
          <Link
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            GitHub profile
            <ArrowUpRightIcon size={32} />
          </Link>
        </div>
      </header>

      <div className="p-2">
        <CommitChomp
          username={username}
          theme={parseTheme(theme)}
          year={parseYear(year)}
          showMonths
          showTotal
          showBest
        />
      </div>
      <div className="space-y-2 text-center text-sm leading-7 text-muted-foreground">
        <p className="hidden pointer-fine:block">
          <Kbd>P</Kbd> to play ·{" "}
          <KbdGroup>
            <Kbd>
              <ArrowLeftIcon size={32} />
            </Kbd>
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            <Kbd>
              <ArrowRightIcon size={32} />
            </Kbd>
          </KbdGroup>{" "}
          or{" "}
          <KbdGroup>
            <Kbd>W</Kbd>
            <Kbd>A</Kbd>
            <Kbd>S</Kbd>
            <Kbd>D</Kbd>
          </KbdGroup>{" "}
          to steer · <Kbd>Q</Kbd> or <Kbd>Esc</Kbd> to quit
        </p>
        <p className="pointer-fine:hidden">
          Swipe or use the buttons to steer.
        </p>
      </div>
    </Container>
  )
}
