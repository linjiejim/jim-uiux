import * as React from "react"

/*
 * Pointer gestures for the drawn phones: mouse, finger and pen alike. One finger does one thing, so
 * the first to claim a drag keeps it. An inner area hears the press before what holds it, which is
 * how "whatever scrolls sideways wins inside its own area" comes out (references/mobile/navigation.md).
 * Distances are in the phone's points: `scale` is how much smaller it is drawn.
 */

export type Drag = { dx: number; dy: number; vx: number; vy: number; x: number; y: number }

type Options = {
  axis: "x" | "y"
  /** 1: only right / down. -1: only left / up. Left out: both. */
  dir?: 1 | -1
  enabled?: boolean
  scale: number
  /** Whether a drag may begin here. */
  from?: (e: React.PointerEvent) => boolean
  onStart?: () => void
  onMove: (d: Drag) => void
  /** `thrown`: let go at speed, in the direction it was going. */
  onEnd: (d: Drag, how: { thrown: boolean; cancelled: boolean }) => void
}

const SLOP = 8
/** Points per millisecond: faster than this is a flick. */
const FLICK = 0.45

let claimed: number | null = null
/** A drag or a long press took this finger: nothing else may. */
export const taken = (id: number) => claimed === id

/** The click a drag would end in goes nowhere. */
export function swallowClick() {
  const stop = (e: Event) => {
    e.stopPropagation()
    e.preventDefault()
  }
  window.addEventListener("click", stop, { capture: true, once: true })
  window.setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 60)
}

export function useDrag(options: Options) {
  const latest = React.useRef(options)
  latest.current = options
  const onPointerDown = React.useCallback((e: React.PointerEvent) => {
    const o = latest.current
    if (o.enabled === false || (e.pointerType === "mouse" && e.button !== 0) || (o.from && !o.from(e))) return
    const id = e.pointerId
    const from = { x: e.clientX, y: e.clientY }
    let last = { ...from, at: e.timeStamp }
    let speed = { x: 0, y: 0 }
    let mine = false
    const drag = (x: number, y: number): Drag => ({
      dx: (x - from.x) / o.scale,
      dy: (y - from.y) / o.scale,
      vx: speed.x / o.scale,
      vy: speed.y / o.scale,
      x,
      y,
    })
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id) return
      if (claimed === id && !mine) return done()
      const d = drag(m.clientX, m.clientY)
      if (!mine) {
        const [along, across] = o.axis === "x" ? [d.dx, d.dy] : [d.dy, d.dx]
        if (Math.abs(across) > SLOP && Math.abs(across) > Math.abs(along)) return done()
        if (Math.abs(along) < SLOP) return
        // the wrong way: it is somebody else's
        if (o.dir && Math.sign(along) !== o.dir) return done()
        mine = true
        claimed = id
        latest.current.onStart?.()
      }
      const ms = Math.max(1, m.timeStamp - last.at)
      speed = { x: speed.x * 0.6 + ((m.clientX - last.x) / ms) * 0.4, y: speed.y * 0.6 + ((m.clientY - last.y) / ms) * 0.4 }
      last = { x: m.clientX, y: m.clientY, at: m.timeStamp }
      m.preventDefault()
      latest.current.onMove(drag(m.clientX, m.clientY))
    }
    const up = (m: PointerEvent) => {
      if (m.pointerId !== id) return
      if (mine) {
        // held still before letting go: not a throw
        if (m.timeStamp - last.at > 80) speed = { x: 0, y: 0 }
        const d = drag(m.clientX, m.clientY)
        const [v, far] = o.axis === "x" ? [d.vx, d.dx] : [d.vy, d.dy]
        if (m.type === "pointerup") swallowClick()
        latest.current.onEnd(d, { thrown: Math.abs(v) > FLICK && Math.sign(v) === Math.sign(far), cancelled: m.type === "pointercancel" })
      }
      done()
    }
    const done = () => {
      if (mine) claimed = null
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
    window.addEventListener("pointermove", move, { passive: false })
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }, [])
  return { onPointerDown }
}

const HOLD_MS = 380

/** Pressed and held (or the right button): what a row or a message offers. */
export function useHold(run: (at: { x: number; y: number }) => void) {
  const latest = React.useRef(run)
  latest.current = run
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      const { clientX: x, clientY: y, pointerId: id } = e
      const timer = window.setTimeout(() => {
        off()
        if (claimed !== null) return
        // the finger is still down: what it does next is not a tap
        window.addEventListener("pointerup", swallowClick, { once: true })
        latest.current({ x, y })
      }, HOLD_MS)
      const move = (m: PointerEvent) => m.pointerId === id && Math.hypot(m.clientX - x, m.clientY - y) > SLOP && off()
      const off = () => {
        window.clearTimeout(timer)
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerup", off)
        window.removeEventListener("pointercancel", off)
      }
      window.addEventListener("pointermove", move)
      window.addEventListener("pointerup", off)
      window.addEventListener("pointercancel", off)
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault()
      latest.current({ x: e.clientX, y: e.clientY })
    },
  }
}
