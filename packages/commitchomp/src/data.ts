import { ROWS, type Grid } from "./types"

// A community API, used so the demo works without a token.
// For production, pass your own data or point `endpoint` at your own service.
const DEFAULT_ENDPOINT = "https://github-contributions-api.jogruber.de/v4"

export type ApiDay = { date: string; count: number; level: number }

/** Turn a flat list of days into grid[column][row], rows starting on Sunday. */
export function toGrid(days: ApiDay[]): Grid {
  if (!days.length) return []
  // pad the first week so no day is dropped
  const lead = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
  const cols = Math.ceil((lead + days.length) / ROWS)

  return Array.from({ length: cols }, (_, c) =>
    Array.from({ length: ROWS }, (_, r) => {
      const day = days[c * ROWS + r - lead]
      return day
        ? {
            count: day.count,
            level: Math.min(4, Math.max(0, day.level)),
            date: day.date,
          }
        : { count: 0, level: 0 }
    })
  )
}

export const totalContributions = (grid: Grid) =>
  grid.reduce((sum, col) => sum + col.reduce((n, day) => n + day.count, 0), 0)

/** Where each month label goes. A short partial month is skipped to avoid overlap. */
export function monthColumns(grid: Grid): { column: number; date: string }[] {
  const out: { column: number; date: string }[] = []
  let last = ""
  grid.forEach((col, column) => {
    const date = col.find((day) => day.date)?.date
    if (!date || date.slice(0, 7) === last) return
    last = date.slice(0, 7)
    const prev = out[out.length - 1]
    if (prev && column - prev.column < 3) out.pop()
    out.push({ column, date })
  })
  return out
}

export async function fetchContributions(
  username: string,
  options: {
    year?: number | "last"
    endpoint?: string
    signal?: AbortSignal
  } = {}
): Promise<Grid> {
  const { year = "last", endpoint = DEFAULT_ENDPOINT, signal } = options
  const res = await fetch(
    `${endpoint}/${encodeURIComponent(username)}?y=${year}`,
    {
      signal,
    }
  )
  if (!res.ok)
    throw new Error(`commitchomp: could not load data for ${username}`)

  const days: ApiDay[] = (await res.json())?.contributions ?? []
  if (!days.length)
    throw new Error(`commitchomp: no contributions for ${username}`)
  return toGrid(days)
}
