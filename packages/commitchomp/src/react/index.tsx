import * as React from "react"
import {
  attachControls,
  monthColumns,
  resolveTheme,
  totalContributions,
  ROWS,
  type Cell,
  type Direction,
  type Grid,
  type Theme,
  type ThemeName,
} from "../index"
import { useChomp, useContributions } from "./hooks"

export type Labels = {
  play: string
  playAgain: string
  quit: string
  idle: string
  loading: string
  error: (error: Error) => string
  playing: (score: string) => string
  over: (score: string) => string
  won: string
  best: (score: string) => string
}

const LABELS: Labels = {
  play: "Play snake",
  playAgain: "Play again",
  quit: "Quit",
  idle: "",
  loading: "Loading contributions…",
  error: () =>
    "Could not load contributions. Check the username and try again.",
  playing: (score) => `${score} contributions eaten`,
  over: (score) => `Game over. You ate ${score} contributions.`,
  won: "You ate everything.",
  best: (score) => `Best: ${score} contributions`,
}

type Slot =
  | "root"
  | "months"
  | "weekdays"
  | "grid"
  | "cell"
  | "tooltip"
  | "bar"
  | "button"
  | "total"
  | "dpad"

export type CommitChompProps = {
  /** GitHub username to load. Not fetched when `contributions` is given. */
  username?: string
  /** Your own data as grid[week][weekday]. Months and tooltips need `date`. */
  contributions?: Grid
  /** A year such as 2026, or "last" for the past 12 months. Default: "last". */
  year?: number | "last"
  /** Base URL of your data service. Default: a community API. */
  endpoint?: string
  /** A theme name or { primary, snake?, empty? }. Default: "github". */
  theme?: ThemeName | Theme
  /** true: the snake wraps at the edges. false: hitting an edge ends the game. Default: true. */
  wrap?: boolean
  /** Show the Play and Quit buttons. Default: true. */
  showButtons?: boolean
  /** Ways to steer the snake. */
  controls?: {
    /** Arrow keys and WASD, Esc quits. Default: true. */
    keyboard?: boolean
    /** Swipe on the graph. Default: true. */
    swipe?: boolean
    /** D-pad: "touch" (touch screens only), true (always) or false. Default: "touch". */
    buttons?: boolean | "touch"

    /** Key that starts a game. Default: "p". */
    playKey?: string | false
    /** Key that quits, besides Esc. Default: "q". */
    quitKey?: string | false
  }
  /** Show month names above the graph. Default: false. */
  showMonths?: boolean
  /** Show Mon, Wed and Fri on the left. Default: false. */
  showWeekdays?: boolean
  /** Show total contributions below the graph. Default: false. */
  showTotal?: boolean
  /** Show the best score, saved in this browser. Default: false. */
  showBest?: boolean
  /** Show day details on hover or tap while not playing. Default: true. */
  tooltip?: boolean
  /** Replace the tooltip content. */
  formatTooltip?: (day: Cell) => React.ReactNode
  /** Replace the total line. Needs `showTotal`. */
  renderTotal?: (info: {
    total: number
    year: number | "last"
    username?: string
  }) => React.ReactNode
  /** Locale for dates and numbers. Does not translate text. Default: "en-US". */
  locale?: string
  /** Override button and status text. */
  labels?: Partial<Labels>
  /** Extra class names for individual parts of the component. */
  classNames?: Partial<Record<Slot, string>>
  /** Extra class on the outer element. */
  className?: string
  /** Inline styles on the outer element, including --chomp-* variables. */
  style?: React.CSSProperties
  /** Called when a game is won or lost, not when you quit. */
  onGameOver?: (result: { score: number; won: boolean }) => void
}

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

const formatDate = (
  date: string,
  locale: string,
  options: Intl.DateTimeFormatOptions
) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, {
    ...options,
    timeZone: "UTC",
  })

// a classic inverted-T pad: up on top, left, down and right underneath
const ARROWS: {
  label: string
  dir: Direction
  col: number
  row: number
  path: string
}[] = [
  { label: "Up", dir: "up", col: 2, row: 1, path: "m6 15 6-6 6 6" },
  { label: "Left", dir: "left", col: 1, row: 2, path: "m15 6-6 6 6 6" },
  { label: "Down", dir: "down", col: 2, row: 2, path: "m6 9 6 6 6-6" },
  { label: "Right", dir: "right", col: 3, row: 2, path: "m9 6 6 6-6 6" },
]

export function CommitChomp({
  username,
  contributions,
  year = "last",
  endpoint,
  theme,
  wrap,
  controls,
  showMonths = false,
  showWeekdays = false,
  showTotal = false,
  showBest = false,
  tooltip = true,
  formatTooltip,
  renderTotal,
  locale = "en-US",
  labels,
  classNames = {},
  className,
  style,
  onGameOver,
  showButtons = true,
}: CommitChompProps) {
  const data = useContributions(contributions ? undefined : username, {
    year,
    endpoint,
  })
  const grid = contributions ?? data.grid
  const text = { ...LABELS, ...labels }
  const number = (n: number) => n.toLocaleString(locale)

  const bestKey = `commitchomp:best:${username ?? "custom"}:${year}`
  const [best, setBest] = React.useState(0)
  React.useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(bestKey)) || 0)
    } catch {
      setBest(0)
    }
  }, [bestKey])

  const { controller, snapshot } = useChomp(grid, {
    wrap,
    onGameOver: (result) => {
      if (result.score > best) {
        setBest(result.score)
        try {
          localStorage.setItem(bestKey, String(result.score))
        } catch {}
      }
      onGameOver?.(result)
    },
  })

  const gridRef = React.useRef<HTMLDivElement>(null)
  const keyboard = controls?.keyboard ?? true
  const swipe = controls?.swipe ?? true
  const playKey = controls?.playKey ?? "p"
  const quitKey = controls?.quitKey ?? "q"
  React.useEffect(
    () =>
      attachControls(controller, gridRef.current, {
        keyboard,
        swipe,
        playKey,
        quitKey,
      }),
    [controller, keyboard, swipe, playKey, quitKey]
  )

  const playing = snapshot.status === "playing"
  const buttons = controls?.buttons ?? "touch"

  const [tip, setTip] = React.useState<{
    day: Cell
    x: number
    y: number
    width: number
  }>()
  React.useEffect(() => setTip(undefined), [grid, playing])

  const showTip = (
    event: React.PointerEvent<HTMLDivElement>,
    day: Cell | undefined
  ) => {
    if (!tooltip || playing || !day?.date) return setTip(undefined)
    const cell = event.currentTarget
    const box = gridRef.current!.getBoundingClientRect()
    const at = cell.getBoundingClientRect()
    setTip({
      day,
      x: at.left - box.left + at.width / 2,
      y: at.top - box.top,
      width: box.width,
    })
  }

  // keep the tooltip inside the graph
  const tipRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const el = tipRef.current
    if (!el || !tip) return
    const half = el.offsetWidth / 2
    el.style.left = `${Math.max(half, Math.min(tip.width - half, tip.x))}px`
  }, [tip])

  const tipText = (day: Cell) =>
    `${day.count ? number(day.count) : "No"} contribution${day.count === 1 ? "" : "s"} on ${formatDate(
      day.date!,
      locale,
      { month: "short", day: "numeric", year: "numeric" }
    )}`

  const snakeAt = new Map<number, number>()
  snapshot.snake.forEach((part, i) => {
    snakeAt.set(
      part.x * ROWS + part.y,
      i === 0 ? 1 : 0.85 - 0.4 * (i / snapshot.snake.length)
    )
  })

  const score = number(snapshot.score)
  const message = data.loading
    ? text.loading
    : data.error && !contributions
      ? text.error(data.error)
      : playing
        ? text.playing(score)
        : snapshot.status === "over"
          ? text.over(score)
          : snapshot.status === "won"
            ? text.won
            : showBest && best
              ? text.best(number(best))
              : text.idle

  const total = grid ? totalContributions(grid) : 0
  const colors = theme ? resolveTheme(theme) : undefined
  const columns = {
    gridTemplateColumns: `repeat(${snapshot.levels.length || 1}, minmax(0, 1fr))`,
  }

  const [head, neck] = snapshot.snake
  let facing = "right"
  if (head && neck) {
    let dx = head.x - neck.x
    let dy = head.y - neck.y
    // a jump of more than one cell means the snake wrapped around an edge
    if (Math.abs(dx) > 1) dx = -Math.sign(dx)
    if (Math.abs(dy) > 1) dy = -Math.sign(dy)
    facing = dx === 1 ? "right" : dx === -1 ? "left" : dy === 1 ? "down" : "up"
  }

  return (
    <div
      data-slot="commit-chomp"
      className={cx("chomp", className, classNames.root)}
      style={
        {
          // only set what was asked for, so CSS can style the rest
          "--chomp-primary": colors?.primary,
          "--chomp-snake": colors?.snake,
          "--chomp-empty": colors?.empty,
          ...style,
        } as React.CSSProperties
      }
    >
      <div
        className="chomp-layout"
        data-weekdays={showWeekdays ? "" : undefined}
      >
        {showMonths && grid && (
          <div
            className={cx("chomp-months", classNames.months)}
            style={columns}
            aria-hidden
          >
            {monthColumns(grid).map(({ column, date }) => (
              <span key={date} style={{ gridColumn: column + 1 }}>
                {formatDate(date, locale, { month: "short" })}
              </span>
            ))}
          </div>
        )}
        {showWeekdays && (
          <div
            className={cx("chomp-weekdays", classNames.weekdays)}
            aria-hidden
          >
            {/* 2023-01-01 is a Sunday; label Mon, Wed, Fri */}
            {[1, 3, 5].map((row) => (
              <span key={row} style={{ gridRow: row + 1 }}>
                {formatDate(`2023-01-0${row + 1}`, locale, {
                  weekday: "short",
                })}
              </span>
            ))}
          </div>
        )}
        <div className="chomp-board">
          <div
            ref={gridRef}
            className={cx("chomp-grid", classNames.grid)}
            role="img"
            aria-label="GitHub contribution graph, playable as a game of snake"
            style={columns}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setTip(undefined)
            }}
          >
            {snapshot.levels.map((col, x) =>
              col.map((level, y) => {
                const opacity = snakeAt.get(x * ROWS + y)
                const day = grid?.[x]?.[y]
                return (
                  <div
                    key={`${x}-${y}`}
                    data-head={
                      head?.x === x && head.y === y ? facing : undefined
                    }
                    className={cx("chomp-cell", classNames.cell)}
                    data-level={level}
                    data-snake={opacity === undefined ? undefined : ""}
                    style={{ gridColumn: x + 1, gridRow: y + 1, opacity }}
                    onPointerEnter={(event) => showTip(event, day)}
                    onPointerDown={(event) => showTip(event, day)}
                  />
                )
              })
            )}
          </div>
          {tip && !playing && (
            <div
              ref={tipRef}
              role="tooltip"
              className={cx("chomp-tooltip", classNames.tooltip)}
              style={{ left: tip.x, top: tip.y }}
            >
              {formatTooltip ? formatTooltip(tip.day) : tipText(tip.day)}
            </div>
          )}
        </div>
      </div>

      <div className={cx("chomp-bar", classNames.bar)}>
        {showButtons &&
          (playing ? (
            <button
              type="button"
              className={cx("chomp-btn", classNames.button)}
              onClick={() => controller.stop()}
            >
              {text.quit}
            </button>
          ) : (
            <button
              type="button"
              className={cx("chomp-btn", classNames.button)}
              data-primary=""
              disabled={snapshot.total === 0}
              onClick={(event) => {
                event.currentTarget.blur() // so space or enter cannot press it mid-game
                controller.start()
              }}
            >
              {snapshot.status === "idle" ? text.play : text.playAgain}
            </button>
          ))}

        <span aria-live="polite" className="chomp-message">
          {message}
        </span>
        {showTotal && grid && (
          <span className={cx("chomp-total", classNames.total)}>
            {renderTotal ? (
              renderTotal({ total, year, username })
            ) : (
              <>
                {number(total)} contributions{" "}
                {year === "last" ? "in the last year" : `in ${year}`}
                {username && (
                  <>
                    {" on "}
                    <a
                      href={`https://github.com/${encodeURIComponent(username)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub
                    </a>
                  </>
                )}
              </>
            )}
          </span>
        )}
      </div>

      {playing && buttons && (
        <div
          className={cx("chomp-dpad", classNames.dpad)}
          role="group"
          aria-label="Snake controls"
          data-touch-only={buttons === "touch" ? "" : undefined}
        >
          {ARROWS.map(({ label, dir, col, row, path }) => (
            <button
              key={dir}
              type="button"
              aria-label={label}
              style={{ gridColumn: col, gridRow: row }}
              onPointerDown={(event) => {
                event.preventDefault()
                controller.turn(dir)
              }}
              onClick={(event) => {
                if (event.detail === 0) controller.turn(dir) // keyboard activation
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={path} />
              </svg>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export {
  useChomp,
  useContributions,
  type UseContributionsOptions,
} from "./hooks"
export { themes } from "../index"
export type {
  Cell,
  Grid,
  Theme,
  ThemeName,
  ControllerOptions,
  Snapshot,
} from "../index"
