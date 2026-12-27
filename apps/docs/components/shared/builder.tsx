"use client"

import { type ThemeName } from "commitchomp"
import { CommitChomp } from "commitchomp/react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { validUser } from "@/lib/params"
import { SITE } from "@/lib/site"
import { CopyButton } from "./copy-button"
import { ArrowRightIcon } from "@phosphor-icons/react"
import Link from "next/link"
import { buttonVariants } from "../ui/button"
import { ThemeSelect } from "./theme-select"
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr"

export function Builder() {
  const [input, setInput] = useState("akkaldhami")
  const [username, setUsername] = useState("akkaldhami")
  const [theme, setTheme] = useState<ThemeName>("github")

  const preview = `${SITE.url}/preview/${username}.svg?theme=${theme}`
  const snippet = `<a href="${SITE.url}/play/${username}?theme=${theme}">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${preview}&mode=dark">
    <img alt="Play snake on my contributions" src="${preview}">
  </picture>
</a>`

  return (
    <section aria-label="Create your snippet" className="space-y-4">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(event) => {
          event.preventDefault()
          if (validUser(input.trim())) setUsername(input.trim())
        }}
      >
        <div className="grid flex-1 gap-2.5">
          <Label htmlFor="username">GitHub username</Label>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>github.com/</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id="username"
              value={input}
              placeholder={username}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              onChange={(event) => setInput(event.target.value)}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="submit"
                variant="default"
                disabled={!validUser(input.trim())}
              >
                <ArrowRightIcon size={32} />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="grid gap-2.5">
          <Label htmlFor="theme">Theme</Label>
          <ThemeSelect value={theme} onChange={setTheme} />
        </div>
      </form>

      <Card>
        <CardContent>
          <CommitChomp
            username={username}
            theme={theme}
            showMonths
            showTotal
            showBest
          />

          <div className="flex justify-end">
            <Link
              href={`/play/${username}?theme=${theme}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Start chomping <ArrowRightIcon size={32} />
            </Link>
          </div>
          <div className="text-center text-sm leading-7 text-muted-foreground">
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
        </CardContent>
      </Card>

      <figure className="relative overflow-hidden rounded-xl border bg-muted/30">
        <figcaption className="flex items-center justify-between border-b bg-muted/50 py-3 pr-1.5 pl-4">
          <span className="font-mono text-xs text-muted-foreground">
            README.md
          </span>
          <CopyButton text={snippet} className="top-1.5 right-2" />
        </figcaption>

        <pre
          tabIndex={0}
          aria-label="README snippet"
          className="scroll-fade-x scrollbar-none overflow-x-auto p-4 font-mono text-sm leading-6 text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
        >
          <code>{snippet}</code>
        </pre>
      </figure>
    </section>
  )
}
