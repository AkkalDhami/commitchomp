import { describe, expect, it } from "vitest"
import { DIRS, createGame, step, turn } from "../src/engine"
import { ROWS, type Grid } from "../src/types"

// 10 weeks of empty days
const empty = (): Grid =>
  Array.from({ length: 10 }, () =>
    Array.from({ length: ROWS }, () => ({ count: 0, level: 0 }))
  )

describe("engine", () => {
  it("starts with a three cell snake heading right", () => {
    const game = createGame(empty())
    expect(game.snake).toHaveLength(3)
    expect(game.dir).toEqual(DIRS.right)
  })

  it("eats food, scores its count, and wins when the board is clear", () => {
    const grid = empty()
    grid[5][3] = { count: 9, level: 2 }
    const game = createGame(grid)
    expect(game.total).toBe(1)
    expect(step(game)).toBe("won")
    expect(game.score).toBe(9)
    expect(game.snake).toHaveLength(4) // grew by one
  })

  it("wraps around the edges by default", () => {
    const game = createGame(empty())
    game.dir = DIRS.up
    game.snake = [{ x: 4, y: 0 }]
    expect(step(game)).toBe("ok")
    expect(game.snake[0]).toEqual({ x: 4, y: ROWS - 1 })
  })

  it("ends the game at a wall when wrap is off", () => {
    const game = createGame(empty(), { wrap: false })
    game.dir = DIRS.up
    game.snake = [{ x: 4, y: 0 }]
    expect(step(game)).toBe("dead")
  })

  it("ignores a turn straight back into the snake", () => {
    const game = createGame(empty())
    expect(turn(game, DIRS.left)).toBe(false)
    expect(turn(game, DIRS.up)).toBe(true)
  })

  it("dies when it runs into itself", () => {
    const game = createGame(empty())
    game.snake = [
      { x: 5, y: 3 },
      { x: 5, y: 4 },
      { x: 4, y: 4 },
      { x: 4, y: 3 },
      { x: 4, y: 2 },
      { x: 5, y: 2 },
      { x: 6, y: 2 }, // the tail, so (5,2) is still a solid body cell
    ]
    game.dir = DIRS.up
    expect(step(game)).toBe("dead")
  })
})
