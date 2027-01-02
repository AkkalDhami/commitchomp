import { ROWS, type Grid, type Point } from "./types"

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const

export type Direction = keyof typeof DIRS
export type StepResult = "ok" | "dead" | "won"

export type Game = {
  levels: number[][] // levels[column][row]; eaten cells are zeroed
  counts: number[][]
  snake: Point[] // head first
  dir: Point
  queue: Point[] // buffered turns, so fast key taps are not lost
  score: number // contributions eaten
  eaten: number // squares eaten
  total: number // squares that can be eaten
  wrap: boolean
}

export const MIN_COLUMNS = 8
export const START_TICK = 140 // ms per move, speeds up as the snake grows
export const MIN_TICK = 70
export const MAX_TICK = 1000
export const SPEED_PRESETS = [
  { label: "Slow", value: 220 },
  { label: "Normal", value: START_TICK },
  { label: "Fast", value: 90 },
] as const

export function createGame(grid: Grid, options: { wrap?: boolean } = {}): Game {
  if (grid.length < MIN_COLUMNS) {
    throw new Error(`commitchomp: need at least ${MIN_COLUMNS} weeks of data`)
  }
  const levels = grid.map((col) =>
    Array.from({ length: ROWS }, (_, y) => col[y]?.level ?? 0)
  )
  const counts = grid.map((col) =>
    Array.from({ length: ROWS }, (_, y) => col[y]?.count ?? 0)
  )

  const y = Math.floor(ROWS / 2)
  const snake = [
    { x: 4, y },
    { x: 3, y },
    { x: 2, y },
  ]
  for (const part of snake) levels[part.x][part.y] = 0

  const total = levels.reduce(
    (sum, col) => sum + col.filter((level) => level > 0).length,
    0
  )

  return {
    levels,
    counts,
    snake,
    dir: { x: 1, y: 0 },
    queue: [],
    score: 0,
    eaten: 0,
    total,
    wrap: options.wrap ?? true,
  }
}

/** Queue a turn. Reversing into yourself and repeats are ignored. */
export function turn(game: Game, dir: Point): boolean {
  const last = game.queue[game.queue.length - 1] ?? game.dir
  const same = dir.x === last.x && dir.y === last.y
  const reverse = dir.x === -last.x && dir.y === -last.y
  if (same || reverse || game.queue.length >= 2) return false
  game.queue.push(dir)
  return true
}

/** Advance the game by one move. */
export function step(game: Game): StepResult {
  const dir = game.queue.shift() ?? game.dir
  game.dir = dir

  const cols = game.levels.length
  const head = game.snake[0]
  let x = head.x + dir.x
  let y = head.y + dir.y

  if (game.wrap) {
    x = (x + cols) % cols
    y = (y + ROWS) % ROWS
  } else if (x < 0 || x >= cols || y < 0 || y >= ROWS) {
    return "dead"
  }

  // the tail moves out of the way this tick, so it is safe to step onto
  const body = game.snake.slice(0, -1)
  if (body.some((part) => part.x === x && part.y === y)) return "dead"

  game.snake.unshift({ x, y })
  if (game.levels[x][y] > 0) {
    game.score += game.counts[x][y]
    game.eaten += 1
    game.levels[x][y] = 0
    if (game.eaten >= game.total) return "won"
  } else {
    game.snake.pop()
  }
  return "ok"
}

export function tickDelay(game: Game, speed = START_TICK): number {
  return Math.max(MIN_TICK, speed - game.snake.length * 0.35)
}
