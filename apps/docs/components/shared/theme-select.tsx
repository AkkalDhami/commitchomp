"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { themes, type ThemeName } from "commitchomp"

export function ThemeSelect({
  value,
  onChange,
}: {
  value: ThemeName
  onChange: (theme: ThemeName) => void
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => next && onChange(next as ThemeName)}
    >
      <SelectTrigger
        id="theme"
        aria-label="Theme"
        className="w-full capitalize sm:w-44"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.keys(themes).map((key) => (
          <SelectItem key={key} value={key} className="capitalize">
            <span
              aria-hidden
              className="mt-1 size-3 rounded-full"
              style={{ background: themes[key as ThemeName].primary }}
            />
            {key}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
