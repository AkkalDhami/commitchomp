import { afterEach, describe, expect, it, vi } from "vitest"
import { createController } from "../src/controller"
import { ROWS, type Grid } from "../src/types"

const gridWithFood = (): Grid => {
  const grid = Array.from({ length: 10 }, () =>
    Array.from({ length: ROWS }, () => ({ count: 0, level: 0 }))
  )
  grid[9][6] = { count: 1, level: 1 }
  return grid
}

describe("controller", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("pauses without advancing and resumes the same game", () => {
    vi.useFakeTimers()
    const controller = createController(gridWithFood(), { speed: 100 })
    controller.start()
    const initialHead = controller.getSnapshot().snake[0]

    vi.advanceTimersByTime(100)
    controller.pause()
    const pausedHead = controller.getSnapshot().snake[0]
    expect(controller.getSnapshot().status).toBe("paused")

    vi.advanceTimersByTime(500)
    expect(controller.getSnapshot().snake[0]).toEqual(pausedHead)

    controller.resume()
    vi.advanceTimersByTime(100)
    expect(controller.getSnapshot().status).toBe("playing")
    expect(controller.getSnapshot().snake[0]).not.toEqual(initialHead)
    controller.destroy()
  })

  it("uses a changed speed for the next scheduled move", () => {
    vi.useFakeTimers()
    const controller = createController(gridWithFood(), { speed: 100 })
    controller.start()
    controller.setOptions({ speed: 70 })

    vi.advanceTimersByTime(69)
    expect(controller.getSnapshot().snake[0]).toEqual({ x: 4, y: 3 })
    vi.advanceTimersByTime(1)
    expect(controller.getSnapshot().snake[0]).toEqual({ x: 5, y: 3 })
    controller.destroy()
  })

  it("rejects speeds outside the supported range", () => {
    expect(() => createController(gridWithFood(), { speed: 69 })).toThrow(
      RangeError
    )
    expect(() => createController(gridWithFood(), { speed: 1001 })).toThrow(
      RangeError
    )
  })
})
