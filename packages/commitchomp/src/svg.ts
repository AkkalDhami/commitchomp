import { totalContributions } from "./data"
import { resolveTheme, type Theme, type ThemeName } from "./themes"
import {
  CELL_SHAPES,
  ROWS,
  type CellShape,
  type CrawlVariant,
  type Grid,
} from "./types"

const OPACITY = [0, 0.35, 0.55, 0.78, 1]
const MODES = {
  light: {
    background: "#ffffff",
    panel: "#ffffff",
    border: "#d0d7de",
    empty: "#ebedf0",
    text: "#24292f",
    eye: "#ffffff",
  },
  dark: {
    background: "#0d1117",
    panel: "#0d1117",
    border: "#30363d",
    empty: "#21262d",
    text: "#e6edf3",
    eye: "#0d1117",
  },
}
const SNAKE_LENGTH = 5
const DEFAULT_SPEED = 140
const MIN_SPEED = 70
const MAX_SPEED = 1000

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)

function isCellShape(value: string): value is CellShape {
  return (CELL_SHAPES as readonly string[]).includes(value)
}

function drawCell(
  shape: CellShape,
  x: number,
  y: number,
  size: number,
  fill: string,
  opacity = 1,
  animation = ""
) {
  const fillAttributes = `fill="${fill}" fill-opacity="${opacity}"`

  if (shape === "circle") {
    return `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 2}" ${fillAttributes}>${animation}</circle>`
  }

  if (shape === "diamond") {
    const points = `${x + size / 2},${y} ${x + size},${y + size / 2} ${x + size / 2},${y + size} ${x},${y + size / 2}`
    return `<polygon points="${points}" ${fillAttributes}>${animation}</polygon>`
  }

  if (shape === "hexagon") {
    const inset = size / 4
    const points = `${x + inset},${y} ${x + size - inset},${y} ${x + size},${y + size / 2} ${x + size - inset},${y + size} ${x + inset},${y + size} ${x},${y + size / 2}`
    return `<polygon points="${points}" ${fillAttributes}>${animation}</polygon>`
  }

  if (shape === "triangle") {
    const points = `${x + size / 2},${y} ${x + size},${y + size} ${x},${y + size}`
    return `<polygon points="${points}" ${fillAttributes}>${animation}</polygon>`
  }

  const radius = shape === "rounded" ? Math.min(3, size / 4) : 0
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" ${fillAttributes}>${animation}</rect>`
}

function contributionPath(columns: number, crawl: CrawlVariant) {
  if (crawl === "horizontal") {
    return Array.from({ length: ROWS }, (_, y) =>
      Array.from({ length: columns }, (_, index) => ({
        x: y % 2 === 0 ? index : columns - 1 - index,
        y,
      }))
    ).flat()
  }

  return Array.from({ length: columns }, (_, x) =>
    Array.from({ length: ROWS }, (_, index) => ({
      x,
      y: x % 2 === 0 ? index : ROWS - 1 - index,
    }))
  ).flat()
}

function directionAngle(
  path: { x: number; y: number }[],
  index: number
): number {
  const current = path[index]
  const next = path[(index + 1) % path.length]
  const dx = next.x - current.x
  const dy = next.y - current.y

  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 0 : 180
  return dy >= 0 ? 90 : 270
}

/** Render an embeddable contribution graph SVG, optionally with an animated snake. */
export function renderSvg(
  grid: Grid,
  options: {
    theme?: ThemeName | Theme
    mode?: "light" | "dark"
    animate?: boolean
    /** Milliseconds per snake move. Valid range: 70–1000. */
    speed?: number
    /** Snake path direction through the graph. */
    crawl?: CrawlVariant
    shape?: CellShape
    username?: string
    year?: number | "last"
    cell?: number
    gap?: number
    title?: string
  } = {}
): string {
  const {
    cell = 12,
    gap = 4,
    mode = "light",
    animate = false,
    speed = DEFAULT_SPEED,
    crawl = "horizontal",
    shape = "rounded",
    username,
    year,
  } = options
  if (!Number.isFinite(speed) || speed < MIN_SPEED || speed > MAX_SPEED) {
    throw new RangeError(
      `commitchomp: speed must be between ${MIN_SPEED} and ${MAX_SPEED} milliseconds`
    )
  }
  if (!Number.isSafeInteger(cell) || cell < 1) {
    throw new RangeError(
      "commitchomp: SVG cell size must be a positive integer"
    )
  }
  if (!Number.isSafeInteger(gap) || gap < 0) {
    throw new RangeError(
      "commitchomp: SVG cell gap must be a non-negative integer"
    )
  }

  const selectedShape = isCellShape(shape) ? shape : "rounded"
  const selectedCrawl = crawl === "vertical" ? "vertical" : "horizontal"
  const title = escape(
    options.title ??
      (username
        ? `${username}'s GitHub contribution graph`
        : "GitHub contribution graph")
  )
  const theme = resolveTheme(options.theme)
  const colors = MODES[mode]
  const color = (value: string) =>
    escape(value === "currentColor" ? colors.text : value)
  const primary = color(theme.primary)
  const snake = color(theme.snake ?? colors.text)
  const empty = color(theme.empty ?? colors.empty)
  const step = cell + gap
  const padding = 6
  const gridWidth = grid.length * step - gap + padding * 2
  const gridHeight = ROWS * step - gap + padding * 2
  const captionHeight = username ? 28 : 0
  const width = Math.max(gridWidth, cell * 8)
  const height = gridHeight + captionHeight
  const path = contributionPath(grid.length, selectedCrawl)
  const moving = animate && path.length > SNAKE_LENGTH
  const duration = `${((path.length * speed) / 1000).toFixed(2)}s`
  const loop = `dur="${duration}" calcMode="discrete" repeatCount="indefinite"`

  const cells = grid
    .flatMap((column, x) =>
      Array.from({ length: ROWS }, (_, y) => {
        const level = column[y]?.level ?? 0
        const xPosition = padding + x * step
        const yPosition = padding + y * step
        const base = drawCell(selectedShape, xPosition, yPosition, cell, empty)
        if (level <= 0) return base

        const pathIndex = path.findIndex(
          (point) => point.x === x && point.y === y
        )
        const eaten =
          moving && pathIndex > 0
            ? `<animate attributeName="opacity" values="1;0" keyTimes="0;${(pathIndex / path.length).toFixed(5)}" ${loop}/>`
            : ""

        return `${base}${drawCell(
          selectedShape,
          xPosition,
          yPosition,
          cell,
          primary,
          OPACITY[level] ?? 1,
          eaten
        )}`
      })
    )
    .join("")

  let snakeMarkup = ""
  if (moving) {
    const startIndex = Math.min(4, path.length - 1)
    const walk = [...path.slice(startIndex), ...path.slice(0, startIndex)]
    const seed = path.slice(
      Math.max(0, startIndex - SNAKE_LENGTH + 1),
      startIndex
    )
    const timeline = [...seed, ...walk]
    const seedLength = seed.length
    const translations = (segment: number) =>
      walk
        .map((_, index) => {
          const point = timeline[seedLength + index - segment] ?? timeline[0]
          return `${point.x * step} ${point.y * step}`
        })
        .join(";")
    const sharedAnimate = `attributeName="transform" type="translate" values="`
    const bodies = Array.from({ length: SNAKE_LENGTH - 1 }, (_, index) => {
      const segment = index + 1
      return `<g transform="translate(${walk[0].x * step} ${walk[0].y * step})"><animateTransform ${sharedAnimate}${translations(segment)}" ${loop}/>${drawCell(
        selectedShape,
        padding,
        padding,
        cell,
        snake,
        1 - segment * 0.12
      )}</g>`
    })
      .reverse()
      .join("")

    const rotateValues = walk
      .map(
        (_, index) => `${directionAngle(walk, index)} ${cell / 2} ${cell / 2}`
      )
      .join(";")
    const eyes = `<circle cx="${cell * 0.66}" cy="${cell * 0.32}" r="${cell * 0.1}" fill="${colors.eye}"/><circle cx="${cell * 0.66}" cy="${cell * 0.68}" r="${cell * 0.1}" fill="${colors.eye}"/>`
    const tongue = `<path d="M${cell - 1} ${cell / 2}h${cell * 0.45}m-${cell * 0.2} 0l${cell * 0.2} -${cell * 0.18}m-${cell * 0.2} ${cell * 0.18}l${cell * 0.2} ${cell * 0.18}" fill="none" stroke="#ef4444" stroke-width="${Math.max(1.2, cell * 0.1)}" stroke-linecap="round" stroke-linejoin="round"/>`
    const head = `<g transform="translate(${walk[0].x * step} ${walk[0].y * step})"><animateTransform ${sharedAnimate}${translations(0)}" ${loop}/><g transform="rotate(${directionAngle(walk, 0)} ${cell / 2} ${cell / 2})"><animateTransform attributeName="transform" type="rotate" values="${rotateValues}" ${loop}/>${drawCell(
      selectedShape,
      padding,
      padding,
      cell,
      snake
    )}${eyes}${tongue}</g></g>`
    snakeMarkup = bodies + head
  }

  const caption = username
    ? `<text x="${width / 2}" y="${gridHeight + 19}" text-anchor="middle" fill="${colors.text}" font-family="system-ui, sans-serif" font-size="11">${escape(username)} · ${totalContributions(grid).toLocaleString("en-US")} commits · ${escape(year == null || year === "last" ? "last 12 months" : String(year))}</text>`
    : ""

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}"><title>${title}</title><rect width="100%" height="100%" fill="${colors.background}"/><rect width="${width}" height="${height}" rx="8" fill="${colors.panel}" stroke="${colors.border}"/>${cells}${snakeMarkup}${caption}</svg>`
}
