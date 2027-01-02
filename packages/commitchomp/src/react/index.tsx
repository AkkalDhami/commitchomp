"use client"

import * as React from "react"
import {
  attachControls,
  monthColumns,
  resolveTheme,
  totalContributions,
  ROWS,
  START_TICK,
  type Cell,
  type CellShape,
  type Direction,
  type Grid,
  type Theme,
  type ThemeName,
  type Controller,
  type Snapshot,
} from "../index"
import { useChomp, useContributions } from "./hooks"

export type Labels = {
  play: string
  playAgain: string
  pause: string
  resume: string
  quit: string
  paused: string
  idle: string
  loading: string
  error: (error: Error) => string
  playing: (score: string) => string
  over: (score: string) => string
  won: string
  best: (score: string) => string
}

const LABELS: Labels = {
  play: "Start chomping",
  playAgain: "Play again",
  pause: "Pause",
  resume: "Resume",
  quit: "Quit",
  paused: "Paused",
  idle: "",
  loading: "Loading contributions…",
  error: () =>
    "Could not load contributions. Check the username and try again.",
  playing: (score) => `${score} contributions eaten`,
  over: (score) => `Game over. You ate ${score} contributions.`,
  won: "You ate everything.",
  best: (score) => `Best: ${score} contributions`,
}

type TooltipState = {
  day: Cell
  x: number
  y: number
  width: number
}

export type ChompTotalInfo = {
  total: number
  year: number | "last"
  username?: string
}

export type ChompStatusInfo = {
  status: Snapshot["status"]
  score: number
  total: number
  best: number
  loading: boolean
  error?: Error
  message: string
}

export type ChompContextValue = {
  username?: string
  year: number | "last"
  locale: string
  swipe: boolean
  grid?: Grid
  loading: boolean
  error?: Error
  total: number
  best: number
  snapshot: Snapshot
  controller: Controller
  status: ChompStatusInfo
  gridRef: React.RefObject<HTMLDivElement | null>
  graphRef: React.RefObject<HTMLDivElement | null>
  rootRef: React.RefObject<HTMLDivElement | null>
  tooltip?: TooltipState
  setTooltip: React.Dispatch<React.SetStateAction<TooltipState | undefined>>
  number: (value: number) => string
  formatDate: (date: string, options: Intl.DateTimeFormatOptions) => string
  tooltipText: (day: Cell) => string
}

const ChompContext = React.createContext<ChompContextValue | null>(null)

/** Read the nearest `<Chomp>` state; throws when rendered outside one. */
export function useChompContext(): ChompContextValue {
  const context = React.useContext(ChompContext)
  if (!context) {
    throw new Error("useChompContext must be used within a <Chomp> component.")
  }
  return context
}

type PresetOptions = {
  shape: CellShape
  speed: number
}

const PresetContext = React.createContext<PresetOptions>({
  shape: "rounded",
  speed: START_TICK,
})

type NativeDivProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "children" | "className" | "style"
>

export type ChompProps = NativeDivProps & {
  username?: string
  contributions?: Grid
  year?: number | "last"
  endpoint?: string
  theme?: ThemeName | Theme
  wrap?: boolean
  locale?: string
  keyboard?: boolean
  swipe?: boolean
  playKey?: string | false
  quitKey?: string | false
  onGameOver?: (result: { score: number; won: boolean }) => void
  children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export function Chomp({
  username,
  contributions,
  year = "last",
  endpoint,
  theme,
  wrap,
  locale = "en-US",
  keyboard = true,
  swipe = true,
  playKey = "p",
  quitKey = "q",
  onGameOver,
  children,
  className,
  style,
  ...rootProps
}: ChompProps) {
  const preset = React.useContext(PresetContext)
  const data = useContributions(contributions ? undefined : username, {
    year,
    endpoint,
  })
  const grid = contributions ?? data.grid
  const [best, setBest] = React.useState(0)
  const [tooltip, setTooltip] = React.useState<TooltipState>()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const graphRef = React.useRef<HTMLDivElement>(null)
  const gridRef = React.useRef<HTMLDivElement>(null)
  const bestKey = `commitchomp:best:${username ?? "custom"}:${year}`
  const total = grid ? totalContributions(grid) : 0

  React.useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(bestKey)) || 0)
    } catch {
      setBest(0)
    }
  }, [bestKey])

  const { controller, snapshot } = useChomp(grid, {
    wrap,
    speed: preset.speed,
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

  React.useEffect(
    () =>
      attachControls(controller, null, {
        keyboard,
        swipe: false,
        playKey,
        quitKey,
      }),
    [controller, keyboard, playKey, quitKey]
  )

  const playing = snapshot.status === "playing"
  const number = (value: number) => value.toLocaleString(locale)
  const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, {
      ...options,
      timeZone: "UTC",
    })
  const score = number(snapshot.score)
  const message = data.loading
    ? LABELS.loading
    : data.error && !contributions
      ? LABELS.error(data.error)
      : playing
        ? LABELS.playing(score)
        : snapshot.status === "paused"
          ? LABELS.paused
          : snapshot.status === "over"
            ? LABELS.over(score)
            : snapshot.status === "won"
              ? LABELS.won
              : ""
  const status: ChompStatusInfo = {
    status: snapshot.status,
    score: snapshot.score,
    total,
    best,
    loading: data.loading,
    error: data.error,
    message,
  }
  const colors = theme ? resolveTheme(theme) : undefined
  const rootStyle = {
    "--chomp-primary": colors?.primary,
    "--chomp-snake": colors?.snake,
    "--chomp-empty": colors?.empty,
    ...style,
  } as React.CSSProperties
  const tooltipText = (day: Cell) =>
    `${day.count ? number(day.count) : "No"} contribution${day.count === 1 ? "" : "s"} on ${formatDate(
      day.date!,
      { month: "short", day: "numeric", year: "numeric" }
    )}`

  React.useEffect(() => setTooltip(undefined), [grid, playing])

  const context: ChompContextValue = {
    username,
    year,
    locale,
    swipe,
    grid,
    loading: data.loading,
    error: data.error,
    total,
    best,
    snapshot,
    controller,
    status,
    gridRef,
    graphRef,
    rootRef,
    tooltip,
    setTooltip,
    number,
    formatDate,
    tooltipText,
  }

  return (
    <ChompContext.Provider value={context}>
      <PresetContext.Provider value={preset}>
        <div
          {...rootProps}
          ref={rootRef}
          data-slot="commit-chomp"
          data-shape={preset.shape}
          className={cx("chomp", className)}
          style={rootStyle}
        >
          {children}
        </div>
      </PresetContext.Provider>
    </ChompContext.Provider>
  )
}

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

function mergeHandlers<E>(
  userHandler: ((event: E) => void) | undefined,
  internalHandler: ((event: E) => void) | undefined
) {
  if (!userHandler) return internalHandler
  if (!internalHandler) return userHandler
  return (event: E) => {
    userHandler(event)
    internalHandler(event)
  }
}

export type ChompGraphProps = React.ComponentPropsWithoutRef<"div">

export function ChompGraph({ className, ...props }: ChompGraphProps) {
  const { graphRef } = useChompContext()
  return (
    <div {...props} ref={graphRef} className={cx("chomp-layout", className)} />
  )
}

export type ChompMonthsProps = React.ComponentPropsWithoutRef<"div">

export function ChompMonths({
  className,
  children,
  style,
  ...props
}: ChompMonthsProps) {
  const { grid, formatDate } = useChompContext()
  if (!grid) return null
  const columns = {
    gridTemplateColumns: `repeat(${grid.length || 1}, minmax(0, 1fr))`,
    ...style,
  }
  return (
    <div
      {...props}
      aria-hidden={props["aria-hidden"] ?? true}
      className={cx("chomp-months", className)}
      style={columns}
    >
      {children ??
        monthColumns(grid).map(({ column, date }) => (
          <span key={date} style={{ gridColumn: column + 1 }}>
            {formatDate(date, { month: "short" })}
          </span>
        ))}
    </div>
  )
}

export type ChompWeekdaysProps = React.ComponentPropsWithoutRef<"div">

export function ChompWeekdays({
  className,
  children,
  ...props
}: ChompWeekdaysProps) {
  const { formatDate } = useChompContext()
  return (
    <div
      {...props}
      aria-hidden={props["aria-hidden"] ?? true}
      className={cx("chomp-weekdays", className)}
    >
      {children ??
        [1, 3, 5].map((row) => (
          <span key={row} style={{ gridRow: row + 1 }}>
            {formatDate(`2023-01-0${row + 1}`, { weekday: "short" })}
          </span>
        ))}
    </div>
  )
}

export type ChompGridProps = React.ComponentPropsWithoutRef<"div">

export function ChompGrid({
  className,
  children,
  style,
  onPointerLeave,
  ...props
}: ChompGridProps) {
  const context = useChompContext()
  const {
    snapshot,
    grid,
    gridRef,
    graphRef,
    rootRef,
    setTooltip,
    controller,
    swipe,
  } = context
  React.useEffect(
    () =>
      attachControls(controller, gridRef.current, {
        keyboard: false,
        swipe,
      }),
    [controller, gridRef, swipe]
  )
  const [head, neck] = snapshot.snake
  let facing = "right"
  if (head && neck) {
    let dx = head.x - neck.x
    let dy = head.y - neck.y
    if (Math.abs(dx) > 1) dx = -Math.sign(dx)
    if (Math.abs(dy) > 1) dy = -Math.sign(dy)
    facing = dx === 1 ? "right" : dx === -1 ? "left" : dy === 1 ? "down" : "up"
  }

  const snakeAt = new Map<number, number>()
  snapshot.snake.forEach((part, index) => {
    snakeAt.set(
      part.x * ROWS + part.y,
      index === 0 ? 1 : 0.85 - 0.4 * (index / snapshot.snake.length)
    )
  })
  const columns = {
    gridTemplateColumns: `repeat(${snapshot.levels.length || 1}, minmax(0, 1fr))`,
    ...style,
  }
  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setTooltip(undefined)
  }
  const showTooltip = (
    event: React.PointerEvent<HTMLDivElement>,
    day: Cell | undefined
  ) => {
    if (!day?.date || context.status.status === "playing") {
      setTooltip(undefined)
      return
    }
    const graph = graphRef.current ?? rootRef.current
    if (!graph) return
    const cell = event.currentTarget
    const box = graph.getBoundingClientRect()
    const at = cell.getBoundingClientRect()
    setTooltip({
      day,
      x: at.left - box.left + at.width / 2,
      y: at.top - box.top,
      width: box.width,
    })
  }

  return (
    <div
      {...props}
      ref={gridRef}
      role={props.role ?? "img"}
      aria-label={
        props["aria-label"] ??
        "GitHub contribution graph, playable as a game of snake"
      }
      className={cx("chomp-grid", className)}
      style={columns}
      onPointerLeave={mergeHandlers(onPointerLeave, handlePointerLeave)}
    >
      {snapshot.levels.map((column, x) =>
        column.map((level, y) => {
          const opacity = snakeAt.get(x * ROWS + y)
          const day = grid?.[x]?.[y]
          return (
            <div
              key={`${x}-${y}`}
              data-head={head?.x === x && head.y === y ? facing : undefined}
              className="chomp-cell"
              data-level={level}
              data-snake={opacity === undefined ? undefined : ""}
              style={{ gridColumn: x + 1, gridRow: y + 1, opacity }}
              onPointerEnter={(event) => showTooltip(event, day)}
              onPointerDown={(event) => showTooltip(event, day)}
            />
          )
        })
      )}
      {children}
    </div>
  )
}

export type ChompTooltipProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "children"
> & {
  children?: (day: Cell) => React.ReactNode
}

export function ChompTooltip({
  className,
  children,
  style,
  ...props
}: ChompTooltipProps) {
  const { tooltip, tooltipText } = useChompContext()
  const tooltipRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const element = tooltipRef.current
    if (!element || !tooltip) return
    const half = element.offsetWidth / 2
    element.style.left = `${Math.max(half, Math.min(tooltip.width - half, tooltip.x))}px`
  }, [tooltip])
  if (!tooltip) return null
  return (
    <div
      {...props}
      ref={tooltipRef}
      role={props.role ?? "tooltip"}
      className={cx("chomp-tooltip", className)}
      style={{ top: tooltip.y, ...style }}
    >
      {children ? children(tooltip.day) : tooltipText(tooltip.day)}
    </div>
  )
}

export type ChompFooterProps = React.ComponentPropsWithoutRef<"div">

export function ChompFooter({ className, ...props }: ChompFooterProps) {
  return <div {...props} className={cx("chomp-bar", className)} />
}

export type ChompPlayButtonProps = React.ComponentPropsWithoutRef<"button">

export function ChompPlayButton({
  className,
  children,
  disabled,
  onClick,
  ...props
}: ChompPlayButtonProps) {
  const { controller, snapshot, grid, loading } = useChompContext()
  const isPlaying = snapshot.status === "playing"
  const isPaused = snapshot.status === "paused"
  const label = isPlaying
    ? LABELS.pause
    : isPaused
      ? LABELS.resume
      : snapshot.status === "idle"
        ? LABELS.play
        : LABELS.playAgain
  return (
    <button
      {...props}
      type={props.type ?? "button"}
      className={cx("chomp-btn", className)}
      data-primary=""
      disabled={
        disabled ||
        !grid ||
        loading ||
        (snapshot.total === 0 && !isPlaying && !isPaused)
      }
      onClick={mergeHandlers(
        onClick,
        (event: React.MouseEvent<HTMLButtonElement>) => {
          event.currentTarget.blur()
          if (isPlaying) controller.pause()
          else if (isPaused) controller.resume()
          else controller.start()
        }
      )}
    >
      {children ?? label}
    </button>
  )
}

export type ChompQuitButtonProps = React.ComponentPropsWithoutRef<"button">

export function ChompQuitButton({
  className,
  children,
  onClick,
  ...props
}: ChompQuitButtonProps) {
  const { controller, snapshot } = useChompContext()
  if (snapshot.status === "idle") return null
  return (
    <button
      {...props}
      type={props.type ?? "button"}
      className={cx("chomp-btn", className)}
      onClick={mergeHandlers(onClick, () => controller.stop())}
    >
      {children ?? LABELS.quit}
    </button>
  )
}

export type ChompStatusProps = Omit<
  React.ComponentPropsWithoutRef<"span">,
  "children"
> & {
  children?: (info: ChompStatusInfo) => React.ReactNode
}

export function ChompStatus({
  className,
  children,
  ...props
}: ChompStatusProps) {
  const { status } = useChompContext()
  return (
    <span
      {...props}
      aria-live={props["aria-live"] ?? "polite"}
      className={cx("chomp-message", className)}
    >
      {children ? children(status) : status.message}
    </span>
  )
}

export type ChompBestProps = Omit<
  React.ComponentPropsWithoutRef<"span">,
  "children"
> & {
  children?: (best: number) => React.ReactNode
}

export function ChompBest({ className, children, ...props }: ChompBestProps) {
  const { best, number } = useChompContext()
  if (!best) return null
  return (
    <span {...props} className={cx("chomp-best", className)}>
      {children ? children(best) : LABELS.best(number(best))}
    </span>
  )
}

export type ChompTotalProps = Omit<
  React.ComponentPropsWithoutRef<"span">,
  "children"
> & {
  children?: (info: ChompTotalInfo) => React.ReactNode
}

export function ChompTotal({ className, children, ...props }: ChompTotalProps) {
  const { total, grid, username, year, number } = useChompContext()
  if (!grid) return null
  return (
    <span {...props} className={cx("chomp-total", className)}>
      {children ? (
        children({ total, year, username })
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
  )
}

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

export type ChompDpadProps = React.ComponentPropsWithoutRef<"div">

export function ChompDpad({ className, children, ...props }: ChompDpadProps) {
  const { controller, snapshot } = useChompContext()
  if (snapshot.status !== "playing") return null
  return (
    <div
      {...props}
      className={cx("chomp-dpad", className)}
      role={props.role ?? "group"}
      aria-label={props["aria-label"] ?? "Snake controls"}
      data-touch-only=""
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
            if (event.detail === 0) controller.turn(dir)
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
      {children}
    </div>
  )
}

export type CommitChompProps = Omit<ChompProps, "children"> & {
  shape?: CellShape
  speed?: number
  showMonths?: boolean
  showWeekdays?: boolean
  showTotal?: boolean
  showBest?: boolean
}

/** The ready-to-use preset, composed from the public compound parts. */
export function CommitChomp({
  shape = "rounded",
  speed = START_TICK,
  showMonths = false,
  showWeekdays = false,
  showTotal = false,
  showBest = false,
  ...props
}: CommitChompProps) {
  return (
    <PresetContext.Provider value={{ shape, speed }}>
      <Chomp {...props}>
        <ChompGraph>
          {showMonths && <ChompMonths />}
          {showWeekdays && <ChompWeekdays />}
          <ChompGrid />
          <ChompTooltip />
        </ChompGraph>
        <ChompFooter>
          <ChompPlayButton />
          <ChompQuitButton />
          <ChompStatus />
          {showBest && <ChompBest />}
          {showTotal && <ChompTotal />}
        </ChompFooter>
        <ChompDpad />
      </Chomp>
    </PresetContext.Provider>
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
  CellShape,
  Grid,
  Theme,
  ThemeName,
  ControllerOptions,
  Snapshot,
} from "../index"
