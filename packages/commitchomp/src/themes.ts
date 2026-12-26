export type Theme = {
  /** one colour; levels 1 to 4 are mixed from it */
  primary: string
  /** defaults to the page's text colour */
  snake?: string
  /** colour of days with no contributions, defaults to a faint tint of the text colour */
  empty?: string
}

export const themes = {
  github: { primary: "#30a14e" },
  emerald: { primary: "#10b981" },
  teal: { primary: "#14b8a6" },
  ocean: { primary: "#3b82f6" },
  indigo: { primary: "#6366f1" },
  violet: { primary: "#8b5cf6" },
  rose: { primary: "#f43f5e", snake: "#f59e0b" },
  orange: { primary: "#f97316" },
  amber: { primary: "#d97706" },
  dracula: { primary: "#bd93f9", snake: "#ff79c6" },
  mono: { primary: "currentColor", snake: "#f43f5e" },
} satisfies Record<string, Theme>

export type ThemeName = keyof typeof themes

/** Accepts a theme name, a theme object, or undefined (github). */
export function resolveTheme(theme: ThemeName | Theme | undefined): Theme {
  if (!theme) return themes.github
  return typeof theme === "string" ? (themes[theme] ?? themes.github) : theme
}
