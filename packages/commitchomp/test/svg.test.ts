import { describe, expect, it } from "vitest"
import { renderSvg } from "../src/svg"
import { ROWS, type Grid } from "../src/types"

const sampleGrid = (): Grid =>
  Array.from({ length: 8 }, (_, week) =>
    Array.from({ length: ROWS }, (_, weekday) => ({
      count: week === 0 && weekday === 0 ? 4 : 0,
      level: week === 0 && weekday === 0 ? 2 : 0,
    }))
  )

describe("renderSvg", () => {
  it("renders the selected shape, crawl animation, and escaped caption", () => {
    const svg = renderSvg(sampleGrid(), {
      shape: "hexagon",
      crawl: "vertical",
      animate: true,
      username: "user<&",
      year: 2026,
    })

    expect(svg).toContain("<polygon points=")
    expect(svg).toContain("<animateTransform")
    expect(svg).toContain("user&#60;&#38;")
    expect(svg).toContain("4 commits · 2026")
  })

  it("changes the snake path for the selected crawl variant", () => {
    const horizontal = renderSvg(sampleGrid(), {
      animate: true,
      crawl: "horizontal",
    })
    const vertical = renderSvg(sampleGrid(), {
      animate: true,
      crawl: "vertical",
    })

    expect(horizontal).not.toBe(vertical)
  })

  it("rejects a speed outside the supported range", () => {
    expect(() => renderSvg(sampleGrid(), { speed: 69 })).toThrow(RangeError)
    expect(() => renderSvg(sampleGrid(), { speed: 1001 })).toThrow(RangeError)
  })
})
