import {
  DIRS,
  createGame,
  step,
  tickDelay,
  turn,
  MIN_COLUMNS,
  MAX_TICK,
  MIN_TICK,
  START_TICK,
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
  /** Milliseconds per move. Valid range: 70–1000. Default: 140. */
  speed?: number
  onGameOver?: (result: { score: number; won: boolean }) => void
}

export type Controller = {
  /** stable between changes, so it works with React's useSyncExternalStore */
  getSnapshot: () => Snapshot
  subscribe: (listener: () => void) => () => void
  start: () => void
  pause: () => void
  resume: () => void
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

function validateOptions(options: ControllerOptions): ControllerOptions {
  const speed = options.speed ?? START_TICK
  if (!Number.isFinite(speed) || speed < MIN_TICK || speed > MAX_TICK) {
    throw new RangeError(
      `commitchomp: speed must be between ${MIN_TICK} and ${MAX_TICK} milliseconds`
    )
  }
  return { ...options, speed }
}

/** Framework-free game controller: owns the timer, the state and the subscribers. */
export function createController(
  initialGrid: Grid,
  initialOptions: ControllerOptions = {}
): Controller {
  let grid = initialGrid
  let options = validateOptions(initialOptions)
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

  const schedule = () => {
    if (game && status === "playing") {
      timer = setTimeout(run, tickDelay(game, options.speed))
    }
  }

  const run = () => {
    if (!game || status !== "playing") return
    const result = step(game)
    if (result !== "ok") {
      status = result === "won" ? "won" : "over"
      emit()
      options.onGameOver?.({ score: game.score, won: result === "won" })
      return
    }
    emit()
    schedule()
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
      schedule()
    },
    pause() {
      if (!game || status !== "playing") return
      clearTimeout(timer)
      status = "paused"
      emit()
    },
    resume() {
      if (!game || status !== "paused") return
      status = "playing"
      emit()
      schedule()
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
      const validated = validateOptions(next)
      const speedChanged = validated.speed !== options.speed
      options = validated
      if (speedChanged && status === "playing") {
        clearTimeout(timer)
        schedule()
      }
    },
    destroy() {
      clearTimeout(timer)
    },
  }
}
