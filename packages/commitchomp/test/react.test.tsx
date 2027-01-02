// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  Chomp,
  ChompBest,
  ChompFooter,
  ChompGraph,
  ChompGrid,
  ChompMonths,
  ChompPlayButton,
  ChompQuitButton,
  ChompStatus,
  ChompTotal,
  ChompTooltip,
  CommitChomp,
} from "../src/react"
import { ROWS, type Grid } from "../src/types"

const contributions = (): Grid => {
  const grid: Grid = Array.from({ length: 10 }, () =>
    Array.from({ length: ROWS }, () => ({ count: 0, level: 0 }))
  )
  grid[8][3] = { count: 4, level: 2, date: "2026-02-25" }
  return grid
}

afterEach(cleanup)

describe("compound React components", () => {
  it("throws a clear error when a part is outside Chomp", () => {
    expect(() => render(<ChompPlayButton />)).toThrow(
      "useChompContext must be used within a <Chomp> component."
    )
  })

  it("renders omitted and reordered parts through wrapper elements", () => {
    render(
      <Chomp contributions={contributions()}>
        <section>
          <ChompFooter>
            <ChompStatus />
          </ChompFooter>
        </section>
        <ChompGraph>
          <ChompGrid aria-label="Custom contribution graph" />
          <ChompMonths />
          <ChompTooltip />
        </ChompGraph>
      </Chomp>
    )

    expect(
      screen.getByRole("img", { name: "Custom contribution graph" })
    ).toBeTruthy()
    expect(screen.getByText("Feb")).toBeTruthy()
  })

  it("starts, pauses, resumes, and quits through the parts", () => {
    const onPlayClick = vi.fn()
    render(
      <Chomp contributions={contributions()} keyboard={false} swipe={false}>
        <ChompGraph>
          <ChompGrid />
        </ChompGraph>
        <ChompFooter>
          <ChompPlayButton onClick={onPlayClick} />
          <ChompQuitButton />
          <ChompStatus />
        </ChompFooter>
      </Chomp>
    )

    fireEvent.click(screen.getByRole("button", { name: "Play snake" }))
    expect(onPlayClick).toHaveBeenCalledOnce()
    expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "Pause" }))
    expect(screen.getByText("Game paused")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Resume" })).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "Resume" }))
    expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Quit" }))
    expect(screen.queryByRole("button", { name: "Quit" })).toBeNull()
    expect(screen.getByRole("button", { name: "Play snake" })).toBeTruthy()
  })

  it("supports function children for status and total content", () => {
    render(
      <Chomp
        username="test-user"
        contributions={contributions()}
        keyboard={false}
        swipe={false}
      >
        <ChompFooter>
          <ChompStatus>{({ status }) => `Current: ${status}`}</ChompStatus>
          <ChompBest>{(best) => `Personal record ${best}`}</ChompBest>
          <ChompTotal>
            {({ total, year, username }) => `${username}: ${total} in ${year}`}
          </ChompTotal>
        </ChompFooter>
        <ChompGraph>
          <ChompGrid />
        </ChompGraph>
      </Chomp>
    )

    expect(screen.getByText("Current: idle")).toBeTruthy()
    expect(screen.getByText("test-user: 4 in last")).toBeTruthy()
    expect(screen.queryByText("Personal record 0")).toBeNull()
  })

  it("keeps the default keyboard play, pause, and quit shortcuts", () => {
    render(
      <Chomp contributions={contributions()}>
        <ChompGraph>
          <ChompGrid />
        </ChompGraph>
        <ChompFooter>
          <ChompStatus>{({ status }) => status}</ChompStatus>
        </ChompFooter>
      </Chomp>
    )

    fireEvent.keyDown(window, { key: "p" })
    expect(screen.getByText("playing")).toBeTruthy()
    fireEvent.keyDown(window, { key: "p" })
    expect(screen.getByText("paused")).toBeTruthy()
    fireEvent.keyDown(window, { key: "q" })
    expect(screen.getByText("idle")).toBeTruthy()
  })

  it("keeps the preset composed from the same public parts", () => {
    render(
      <CommitChomp
        username="akkaldhami"
        contributions={contributions()}
        showMonths
        showWeekdays
        showTotal
        showBest
      />
    )

    expect(screen.getByRole("img")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Play snake" })).toBeTruthy()
    expect(screen.getByText(/4 contributions in the last year on/)).toBeTruthy()
  })
})
