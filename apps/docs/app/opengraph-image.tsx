import { SITE } from "@/lib/site"
import { ImageResponse } from "next/og"

export const alt = SITE.title
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const ROWS = 7
const COLS = 26
const GREENS = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"]

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0a0a0a",
        padding: 72,
        color: "#e6edf3",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 42,
          fontWeight: 700,
          color: "#39d353",
        }}
      >
        {SITE.name}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {Array.from({ length: ROWS }).map((_, r) => (
          <div key={r} style={{ display: "flex", gap: 12 }}>
            {Array.from({ length: COLS }).map((_, c) => (
              <div
                key={c}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: GREENS[(r * 7 + c * 3) % GREENS.length],
                }}
              />
            ))}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.15 }}>
          Play snake on your GitHub contribution graph
        </div>
        <div style={{ fontSize: 28, color: "#8b949e" }}>
          {SITE.url.replace(/^https?:\/\//, "")}
        </div>
      </div>
    </div>,
    size
  )
}
