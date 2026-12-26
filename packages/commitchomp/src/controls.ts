import type { Controller } from "./controller"
import type { Direction } from "./engine"

const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
}

export type ControlOptions = {
  keyboard?: boolean
  swipe?: boolean
}

const SWIPE_DISTANCE = 16

/**
 * Wire keyboard and swipe input to a controller. Returns a cleanup function.
 * The keyboard is only handled while a game is running, so the page scrolls normally otherwise.
 */
export function attachControls(
  controller: Controller,
  element: HTMLElement | null,
  options: ControlOptions = {}
): () => void {
  const { keyboard = true, swipe = true } = options
  const cleanups: (() => void)[] = []
  const playing = () => controller.getSnapshot().status === "playing"

  if (keyboard) {
    const onKey = (event: KeyboardEvent) => {
      if (!playing() || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest?.("input, textarea, select, [contenteditable]"))
        return
      if (event.key === "Escape") return controller.stop()
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      const dir = KEYS[key]
      if (!dir) return
      event.preventDefault() // arrows must not scroll the page mid-game
      controller.turn(dir)
    }
    window.addEventListener("keydown", onKey)
    cleanups.push(() => window.removeEventListener("keydown", onKey))
  }

  if (swipe && element) {
    let from: { x: number; y: number } | null = null

    const onDown = (event: PointerEvent) => {
      from = { x: event.clientX, y: event.clientY }
    }
    const onMove = (event: PointerEvent) => {
      if (!from || !playing()) return
      const dx = event.clientX - from.x
      const dy = event.clientY - from.y
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_DISTANCE) return
      controller.turn(
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up"
      )
      from = { x: event.clientX, y: event.clientY }
    }
    const onEnd = () => {
      from = null
    }

    element.addEventListener("pointerdown", onDown)
    element.addEventListener("pointermove", onMove)
    element.addEventListener("pointerup", onEnd)
    element.addEventListener("pointercancel", onEnd)

    // the page must not scroll under a swipe, but only while playing
    const unsubscribe = controller.subscribe(() => {
      element.style.touchAction = playing() ? "none" : ""
    })

    cleanups.push(() => {
      element.removeEventListener("pointerdown", onDown)
      element.removeEventListener("pointermove", onMove)
      element.removeEventListener("pointerup", onEnd)
      element.removeEventListener("pointercancel", onEnd)
      element.style.touchAction = ""
      unsubscribe()
    })
  }

  return () => cleanups.forEach((cleanup) => cleanup())
}
