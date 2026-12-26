"use client"

import { themes } from "commitchomp"
import { useEffect, useState } from "react"
import { validUser } from "@/lib/params"
import { Container } from "@/components/ui/container"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import Link from "next/link"
import { Route } from "next"

const items = Object.keys(themes).map((key) => ({
  value: key,
  label: key,
}))

export default function Home() {
  const [username, setUsername] = useState("akkaldhami")
  const [theme, setTheme] = useState("github")
  const [origin, setOrigin] = useState("")
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOrigin(window.location.origin), [])

  const name = username.trim()
  const preview = `${origin}/preview/${name}.svg?theme=${theme}`
  const play = `${origin}/play/${name}?theme=${theme}`
  const snippet = `<a href="${play}">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${preview}&mode=dark">
    <img alt="Play snake on my contributions" src="${preview}">
  </picture>
</a>`

  return (
    <main className="p-12">
      <Container className="space-y-4">
        <Heading>Play snake on your contributions</Heading>
        <Input
          aria-label="GitHub username"
          placeholder="GitHub username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <Select items={items}>
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Theme" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {items.map((item) => (
                <SelectItem
                  key={item.value}
                  onClick={() => setTheme(item.value)}
                  value={item.value}
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        {validUser(name) && (
          <>
            <p>
              <Link href={play as Route} className="underline underline-offset-4">Play your graph</Link>
            </p>
            <SubHeading>Paste this into your GitHub README:</SubHeading>
            <pre className="scroll-fade-x scrollbar-none overflow-x-auto rounded-lg border p-4 font-mono wrap-break-word text-muted-foreground">
              <code>{snippet}</code>
            </pre>
          </>
        )}
      </Container>
    </main>
  )
}
