export type Point = { x: number; y: number }

/** One day on the contribution graph. `level` is GitHub's 0 to 4 intensity. */
export type Cell = { count: number; level: number; date?: string }

/** grid[column][row]. Columns are weeks, rows are weekdays (Sunday first). */
export type Grid = Cell[][]

export type Status = "idle" | "playing" | "paused" | "over" | "won"

export const CELL_SHAPES = [
  "rounded",
  "square",
  "circle",
  "diamond",
  "hexagon",
  "triangle",
] as const

export type CellShape = (typeof CELL_SHAPES)[number]

export type CrawlVariant = "horizontal" | "vertical"

export const ROWS = 7
