import * as React from "react"
import {
  createController,
  fetchContributions,
  totalContributions,
  type Controller,
  type ControllerOptions,
  type Grid,
  type Snapshot,
} from "../index"

export type UseContributionsOptions = {
  /** The year to fetch contributions for. Defaults to "last" (the last year with contributions). */
  year?: number | "last"
  /** The endpoint to fetch contributions from. Defaults to the community API. */
  endpoint?: string
}

/** Load a user's contributions and their total. Pass no username to skip. */
export function useContributions(
  username: string | undefined,
  { year = "last", endpoint }: UseContributionsOptions = {}
) {
  const key = username ? JSON.stringify([username, year, endpoint]) : ""
  const [result, setResult] = React.useState<{
    key: string
    grid?: Grid
    error?: Error
  }>({ key: "" })

  React.useEffect(() => {
    if (!username) return
    const abort = new AbortController()
    fetchContributions(username, { year, endpoint, signal: abort.signal })
      .then((grid) => setResult({ key, grid }))
      .catch((error: Error) => {
        if (!abort.signal.aborted) setResult({ key, error })
      })
    return () => abort.abort()
  }, [endpoint, key, username, year])

  // never return the previous user's or year's data
  const current = result.key === key ? result : undefined
  return {
    grid: current?.grid,
    error: current?.error,
    loading: Boolean(username) && !current,
    total: current?.grid ? totalContributions(current.grid) : 0,
    year,
  }
}

/** The game as a hook, for building your own UI. */
export function useChomp(
  grid: Grid | undefined,
  options: ControllerOptions = {}
): { controller: Controller; snapshot: Snapshot } {
  const [controller] = React.useState(() =>
    createController(grid ?? [], options)
  )

  React.useEffect(() => {
    controller.setGrid(grid ?? [])
  }, [controller, grid])
  React.useEffect(() => {
    controller.setOptions(options)
  })
  React.useEffect(() => () => controller.destroy(), [controller])

  const snapshot = React.useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot
  )
  return { controller, snapshot }
}
