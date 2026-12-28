"use client"

/**
 * List motion: a row that arrives unfolds in, one that leaves folds out where it was, so the rows around it slide instead of jumping.
 *
 * Only small changes to the same list move. A new `scope` (another tab, filter, search or page),
 * the first load, or more than `max` rows arriving (or leaving) at once just show the new list:
 * dozens of rows fading together tell the reader nothing. A leaving row stays at its old place,
 * inert, until its exit has played (the theme's --duration-base, so a skin's timing holds).
 *
 *   const rows = useListMotion(items, (m) => m.id, filterKey)
 *   {rows.map((r) => <MotionRow key={r.key} motion={r.motion}><Item item={r.item} /></MotionRow>)}
 *
 * Under reduced motion rows fade instead of folding (the theme swaps animate-row-in / -out).
 * useFreshAbove counts the rows that arrived while the reader was further down, for a pill
 * (「↑ 3 条新」) that takes them back to the top.
 */
import * as React from "react"
import { cn } from "@/lib/utils"

export type RowMotion = "enter" | "stay" | "leave"
export type MotionRowItem<T> = { item: T; key: string; motion: RowMotion }

/**
 * The bookkeeping behind useListMotion, outside React: feed it each list, draw the rows it
 * returns, and `settle()` once arrivals and exits have played. Feeding the same rows twice
 * (a list rebuilt every render, a row whose content changed) changes nothing.
 */
export function createListMotion<T>() {
  let prev: { scope: string; items: T[]; keys: string[]; joined: string } | null = null
  // a leaving row, the list it left and its place there: it stays right after the nearest row
  // above it that is still in the list (rows arriving above it don't push it past its neighbour)
  const leaving = new Map<string, { item: T; from: string[]; at: number }>()
  let entering = new Set<string>()
  let version = 0
  return {
    next(items: T[], keyOf: (t: T) => string, scope: string, max: number): MotionRowItem<T>[] {
      const keys = items.map(keyOf)
      const joined = keys.join("\n")
      if (!prev || prev.scope !== scope) {
        // the first list, or another list: no motion
        leaving.clear()
        entering = new Set()
      } else if (prev.joined !== joined) {
        const now = new Set(keys)
        const was = new Set(prev.keys)
        const gone = prev.keys.flatMap((k, i) => (now.has(k) ? [] : [{ k, i }]))
        const added = keys.filter((k) => !was.has(k))
        if (gone.length <= max) for (const g of gone) leaving.set(g.k, { item: prev.items[g.i]!, from: prev.keys, at: g.i })
        // a list that was empty is a first load, not an arrival
        entering = new Set(prev.keys.length && added.length <= max ? added : [])
        if (entering.size || (gone.length && gone.length <= max)) version++
      }
      for (const k of keys) leaving.delete(k) // came back before it finished leaving
      prev = { scope, items, keys, joined }
      if (!leaving.size) return items.map((item, i) => ({ item, key: keys[i]!, motion: entering.has(keys[i]!) ? "enter" : "stay" }))
      // each leaving row follows the nearest row above it that is still drawn (staying or leaving)
      const present = new Set(keys)
      const here = (k: string) => present.has(k) || leaving.has(k)
      const after = new Map<string | null, { item: T; key: string }[]>()
      for (const [key, l] of leaving) {
        let anchor: string | null = null
        for (let i = l.at - 1; i >= 0 && anchor === null; i--) if (here(l.from[i]!)) anchor = l.from[i]!
        after.set(anchor, [...(after.get(anchor) ?? []), { item: l.item, key }])
      }
      const out: MotionRowItem<T>[] = []
      const placed = new Set<string>()
      const trail = (anchor: string | null) => {
        for (const r of after.get(anchor) ?? []) {
          if (placed.has(r.key)) continue
          placed.add(r.key)
          out.push({ ...r, motion: "leave" })
          trail(r.key)
        }
      }
      trail(null)
      items.forEach((item, i) => {
        out.push({ item, key: keys[i]!, motion: entering.has(keys[i]!) ? "enter" : "stay" })
        trail(keys[i]!)
      })
      for (const [key, l] of leaving) if (!placed.has(key)) out.push({ item: l.item, key, motion: "leave" })
      return out
    },
    /** Rows still arriving or leaving. */
    get pending() {
      return entering.size + leaving.size
    },
    /** Changes each time rows start arriving or leaving. */
    get version() {
      return version
    },
    /** Arrivals and exits have played: arriving rows stay, leaving rows drop out. */
    settle() {
      entering = new Set()
      leaving.clear()
    },
  }
}

/** How long arrivals and exits take: the theme's tokens (a skin may change them) and a frame to spare. */
export function motionMs(read: (name: string) => string = cssVar) {
  const ms = (name: string, fallback: number) => {
    const v = read(name).trim()
    const n = v.endsWith("ms") ? parseFloat(v) : v.endsWith("s") ? parseFloat(v) * 1000 : NaN
    return Number.isFinite(n) ? n : fallback
  }
  return Math.max(ms("--duration-slow", 240), ms("--duration-base", 200)) + 40
}

function cssVar(name: string) {
  return typeof document === "undefined" ? "" : getComputedStyle(document.documentElement).getPropertyValue(name)
}

export function useListMotion<T>(items: T[], keyOf: (t: T) => string, scope: string, max = 6): MotionRowItem<T>[] {
  const [core] = React.useState(() => createListMotion<T>())
  const [settled, settle] = React.useReducer((n: number) => n + 1, 0)
  // keyOf is a lookup (often an inline arrow); the list, its scope and settling are what change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = React.useMemo(() => core.next(items, keyOf, scope, max), [core, items, scope, max, settled])
  const version = core.version
  React.useEffect(() => {
    if (!core.pending) return
    const t = setTimeout(() => {
      core.settle()
      settle()
    }, motionMs())
    return () => clearTimeout(t)
  }, [core, version])
  return rows
}

/** The row's frame: a one-row grid that unfolds / folds while the row arrives or leaves. A leaving row is inert. */
export function MotionRow({ motion, className, children }: { motion: RowMotion; className?: string; children: React.ReactNode }) {
  return (
    <div
      data-motion={motion}
      inert={motion === "leave" || undefined}
      // As wide as the list, however long a line in it is: a bare `grid` would grow with the line.
      className={cn("grid grid-cols-[minmax(0,1fr)]", motion === "enter" && "animate-row-in", motion === "leave" && "animate-row-out", className)}
    >
      <div className={cn("min-h-0", motion !== "stay" && "overflow-hidden")}>{children}</div>
    </div>
  )
}

/**
 * Rows that started arriving since the last look (`seen`: the keys arriving then). The same
 * arrival counts once, however often the list renders while it plays.
 */
export function freshArrivals(seen: ReadonlySet<string>, rows: { key: string; motion: RowMotion }[]) {
  const entering = new Set(rows.flatMap((r) => (r.motion === "enter" ? [r.key] : [])))
  let fresh = 0
  for (const k of entering) if (!seen.has(k)) fresh++
  return { fresh, entering }
}

/**
 * New rows arriving above while the reader is further down: how many came since they left the
 * top, for a 「↑ 3 条新」 pill. Put `sentinel` (a ref) on an element at the top of the list;
 * seeing it again clears the count, and `jump` scrolls back up to it.
 */
export function useFreshAbove(rows: { key: string; motion: RowMotion }[]) {
  const node = React.useRef<HTMLElement | null>(null)
  const away = React.useRef(false)
  const seen = React.useRef<ReadonlySet<string>>(new Set())
  const [count, setCount] = React.useState(0)
  const sentinel = React.useCallback((el: HTMLElement | null) => {
    node.current = el
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => {
      away.current = !e!.isIntersecting
      if (e!.isIntersecting) setCount(0)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      node.current = null
    }
  }, [])
  React.useEffect(() => {
    const { fresh, entering } = freshArrivals(seen.current, rows)
    seen.current = entering
    if (fresh && away.current) setCount((c) => c + fresh)
  }, [rows])
  const jump = React.useCallback(() => {
    const still = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches
    // nearest: back to the top of the list's own scroller, without also moving the page around it
    node.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" })
    setCount(0)
  }, [])
  return { count, sentinel, jump }
}
