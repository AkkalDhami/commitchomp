import { themes, type ThemeName } from "commitchomp"

export const validUser = (name: string) => /^[a-z\d-]{1,39}$/i.test(name)

export const parseTheme = (value?: string | null): ThemeName =>
  value && Object.hasOwn(themes, value) ? (value as ThemeName) : "github"

export const parseYear = (value?: string | null) =>
  value && /^20\d\d$/.test(value) ? Number(value) : "last"
