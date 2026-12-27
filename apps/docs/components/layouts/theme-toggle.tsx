"use client"

import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

import { useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"
import { CircleHalfIcon } from "@phosphor-icons/react"

const subscribe = () => () => {}
const getSnapshot = () => true
const getServerSnapshot = () => false

export function ThemeToggle({ className }: { className?: string }) {
  const { systemTheme, theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  const currentTheme = theme === "system" ? systemTheme : theme
  const isDark = mounted && currentTheme === "dark"

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <Button
      onClick={toggleTheme}
      variant="ghost"
      size={"icon"}
      className={cn(
        "relative text-foreground hover:bg-transparent dark:hover:bg-transparent",
        className
      )}
      aria-label="Toggle theme"
    >
      <div
        key={isDark ? "dark" : "light"}
        className="flex items-center justify-center"
      >
        <CircleHalfIcon
          size={20}
          strokeWidth="2px"
          weight="fill"
          className="size-5"
        />
      </div>
    </Button>
  )
}
