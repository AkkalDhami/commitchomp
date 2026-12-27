import { resolveTheme, type Theme, type ThemeName } from "./themes"
import { ROWS, type Grid } from "./types"

const OPACITY = [0, 0.35, 0.55, 0.78, 1]
const MODES = {
  light: { background: "#ffffff", empty: "#ebedf0", text: "#24292f" },
  dark: { background: "#0d1117", empty: "#21262d", text: "#e6edf3" },
}
const SNAKE_LENGTH = 5
const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** A picture of the graph for README images, optionally with a moving snake. */
export function renderSvg(
  grid: Grid,
  options: {
    theme?: ThemeName | Theme
    mode?: "light" | "dark"
    animate?: boolean
    /** seconds per snake move */
    speed?: number
    cell?: number
    gap?: number
    title?: string
  } = {}
): string {
  const {
    cell = 11,
    gap = 3,
    mode = "light",
    animate = false,
    speed = 0.08,
  } = options
  const title = escape(options.title ?? "GitHub contribution graph")
  const theme = resolveTheme(options.theme)
  const colors = MODES[mode]
  const color = (value: string) =>
    escape(value === "currentColor" ? colors.text : value)
  const primary = color(theme.primary)
  const snake = color(theme.snake ?? colors.text)
  const empty = color(theme.empty ?? colors.empty)

  const step = cell + gap
  const width = Math.max(0, grid.length * step - gap) + gap * 2
  const height = ROWS * step - gap + gap * 2
  const at = (x: number, y: number) =>
    `x="${gap + x * step}" y="${gap + y * step}"`
  const box = `width="${cell}" height="${cell}" rx="2"`

  // down one week, up the next
  const path = grid.flatMap((_, x) =>
    Array.from({ length: ROWS }, (_, i) => ({ x, y: x % 2 ? ROWS - 1 - i : i }))
  )
  const moving = animate && path.length > SNAKE_LENGTH
  const loop = `dur="${(path.length * speed).toFixed(2)}s" calcMode="discrete" repeatCount="indefinite"`

  const squares = path
    .map(({ x, y }, k) => {
      const level = grid[x][y]?.level ?? 0
      const base = `<rect ${at(x, y)} ${box} fill="${empty}"/>`
      if (level <= 0) return base
      // hide the colour once the snake's head arrives
      const eaten =
        moving && k > 0
          ? `<animate attributeName="opacity" values="1;0" keyTimes="0;${(k / path.length).toFixed(5)}" ${loop}/>`
          : ""
      return `${base}<rect ${at(x, y)} ${box} fill="${primary}" fill-opacity="${OPACITY[level] ?? 1}">${eaten}</rect>`
    })
    .join("")

  const body = moving
    ? Array.from({ length: SNAKE_LENGTH }, (_, i) => {
        const moves = path
          .map((_, t) => {
            const p = path[Math.max(0, t - i)]
            return `${p.x * step} ${p.y * step}`
          })
          .join(";")
        return `<rect ${at(0, 0)} ${box} fill="${snake}" fill-opacity="${1 - i * 0.12}"><animateTransform attributeName="transform" type="translate" values="${moves}" ${loop}/></rect>`
      })
        .reverse()
        .join("")
    : ""

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}"><title>${title}</title><rect width="100%" height="100%" rx="6" fill="${colors.background}"/>${squares}${body}</svg>`
}
