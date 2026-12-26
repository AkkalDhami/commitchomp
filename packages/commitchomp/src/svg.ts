import { resolveTheme, type Theme, type ThemeName } from "./themes"
import { ROWS, type Grid } from "./types"

const OPACITY = [1, 0.35, 0.55, 0.78, 1]
const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** A static picture of the graph, for README preview images. */
export function renderSvg(
  grid: Grid,
  options: {
    theme?: ThemeName | Theme
    mode?: "light" | "dark"
    cell?: number
    gap?: number
    title?: string
  } = {}
): string {
  const {
    cell = 11,
    gap = 3,
    mode = "light",
    title = "GitHub contribution graph",
  } = options
  const theme = resolveTheme(options.theme)
  const text = mode === "dark" ? "#e6edf3" : "#24292f"
  const primary = theme.primary === "currentColor" ? text : theme.primary
  const empty = theme.empty ?? (mode === "dark" ? "#21262d" : "#ebedf0")
  const step = cell + gap
  const width = Math.max(0, grid.length * step - gap)
  const height = ROWS * step - gap

  const rects = grid
    .flatMap((col, x) =>
      col.map((day, y) => {
        const level = day.level > 0 ? day.level : 0
        return `<rect x="${x * step}" y="${y * step}" width="${cell}" height="${cell}" rx="2" fill="${escape(
          level ? primary : empty
        )}" fill-opacity="${OPACITY[level] ?? 1}"/>`
      })
    )
    .join("")

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escape(title)}"><title>${escape(title)}</title>${rects}</svg>`
}
