import {
  DIRS,
  createGame,
  step,
  tickDelay,
  turn,
  MIN_COLUMNS,
  type Direction,
  type Game,
} from "./engine"
import type { Grid, Point, Status } from "./types"

export type Snapshot = {
  status: Status
  score: number
  eaten: number
  total: number
  snake: Point[]
  levels: number[][]
  version: number
}

export type ControllerOptions = {
  wrap?: boolean
  onGameOver?: (result: { score: number; won: boolean }) => void
}

export type Controller = {
  /** stable between changes, so it works with React's useSyncExternalStore */
  getSnapshot: () => Snapshot
  subscribe: (listener: () => void) => () => void
  start: () => void
  stop: () => void
  turn: (dir: Direction | Point) => void
  setGrid: (grid: Grid) => void
  setOptions: (options: ControllerOptions) => void
  destroy: () => void
}

const countFood = (grid: Grid) =>
  grid.reduce(
    (sum, col) => sum + col.filter((cell) => cell.level > 0).length,
    0
  )

const sameGrid = (a: Grid, b: Grid) =>
  a.length === b.length &&
  a.every((col, x) =>
    col.every(
      (day, y) => day.level === b[x][y]?.level && day.count === b[x][y]?.count
    )
  )

/** Framework-free game controller: owns the timer, the state and the subscribers. */
export function createController(
  initialGrid: Grid,
  initialOptions: ControllerOptions = {}
): Controller {
  let grid = initialGrid
  let options = initialOptions
  let game: Game | null = null
  let status: Status = "idle"
  let version = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const listeners = new Set<() => void>()

  const read = (): Snapshot =>
    game
      ? {
          status,
          score: game.score,
          eaten: game.eaten,
          total: game.total,
          snake: game.snake.map((part) => ({ ...part })),
          levels: game.levels.map((col) => col.slice()),
          version,
        }
      : {
          status,
          score: 0,
          eaten: 0,
          total: countFood(grid),
          snake: [],
          levels: grid.map((col) => col.map((cell) => cell.level)),
          version,
        }

  let snapshot = read()
  const emit = () => {
    version += 1
    snapshot = read()
    listeners.forEach((listener) => listener())
  }

  const run = () => {
    if (!game) return
    const result = step(game)
    if (result !== "ok") {
      status = result === "won" ? "won" : "over"
      emit()
      options.onGameOver?.({ score: game.score, won: result === "won" })
      return
    }
    emit()
    timer = setTimeout(run, tickDelay(game))
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    start() {
      if (grid.length < MIN_COLUMNS || countFood(grid) === 0) return
      clearTimeout(timer)
      game = createGame(grid, { wrap: options.wrap })
      status = "playing"
      emit()
      timer = setTimeout(run, tickDelay(game))
    },
    stop() {
      clearTimeout(timer)
      game = null
      status = "idle"
      emit()
    },
    turn(dir) {
      if (!game || status !== "playing") return
      turn(game, typeof dir === "string" ? DIRS[dir] : dir)
    },
    setGrid(next) {
      if (next === grid) return
      // a new array with the same data must not reset a running or finished game
      if (sameGrid(next, grid)) {
        grid = next
        return
      }
      clearTimeout(timer)
      grid = next
      game = null
      status = "idle"
      emit()
    },
    setOptions(next) {
      options = next
    },
    destroy() {
      clearTimeout(timer)
    },
  }
}
