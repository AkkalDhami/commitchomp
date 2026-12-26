export type Point = { x: number; y: number }

/** One day on the contribution graph. `level` is GitHub's 0 to 4 intensity. */
export type Cell = { count: number; level: number; date?: string }

/** grid[column][row]. Columns are weeks, rows are weekdays (Sunday first). */
export type Grid = Cell[][]

export type Status = "idle" | "playing" | "over" | "won"

export const ROWS = 7
