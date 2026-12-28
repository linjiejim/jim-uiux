/** List motion: which rows move, where leaving rows stay, what counts as new above; server render of MotionRow. */
import { createElement as h } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { MotionRow, createListMotion, freshArrivals, motionMs } from "@/registry/jim/hooks/use-list-motion"

const id = (s: string) => s
/** "a b+ c-": each row's key, + arriving, - leaving. */
const show = (rows: { key: string; motion: string }[]) => rows.map((r) => r.key + (r.motion === "enter" ? "+" : r.motion === "leave" ? "-" : "")).join(" ")

function list(max = 6) {
  const m = createListMotion<string>()
  return { m, next: (items: string[], scope = "all") => show(m.next(items, id, scope, max)) }
}

describe("list motion", () => {
  it("the first list, and a list that was empty, don't move", () => {
    const { next } = list()
    expect(next([])).toBe("")
    expect(next(["a", "b", "c"])).toBe("a b c")
  })

  it("a row that arrives unfolds in; the rest stay", () => {
    const { next } = list()
    next(["a", "b"])
    expect(next(["n", "a", "b"])).toBe("n+ a b")
  })

  it("a row that leaves stays at its old place until it settles", () => {
    const { m, next } = list()
    next(["a", "b", "c", "d"])
    expect(next(["a", "d"])).toBe("a b- c- d")
    expect(m.pending).toBe(2)
    m.settle()
    expect(next(["a", "d"])).toBe("a d")
    expect(m.pending).toBe(0)
  })

  it("a leaving row keeps to the row it followed, however many arrive above it", () => {
    const { next } = list()
    next(["a", "b", "c"])
    expect(next(["x", "y", "a", "c"])).toBe("x+ y+ a b- c")
    // nothing above it is left: it leaves from the top
    expect(next(["y", "c"])).toBe("x- y a- b- c")
  })

  it("the same rows again (a list rebuilt every render) change nothing", () => {
    const { m, next } = list()
    next(["a", "b"])
    expect(next(["n", "a"])).toBe("n+ a b-")
    const v = m.version
    expect(next(["n", "a"])).toBe("n+ a b-")
    expect(m.version).toBe(v)
  })

  it("after settling, arrivals stay put", () => {
    const { m, next } = list()
    next(["a"])
    next(["n", "a"])
    m.settle()
    expect(next(["n", "a"])).toBe("n a")
  })

  it("a row that comes back before it finished leaving unfolds back in place", () => {
    const { next } = list()
    next(["a", "b", "c"])
    expect(next(["a", "c"])).toBe("a b- c")
    expect(next(["a", "b", "c"])).toBe("a b+ c")
  })

  it("another scope is another list: nothing moves, and what was leaving is gone", () => {
    const { next } = list()
    next(["a", "b"])
    expect(next(["a"])).toBe("a b-")
    expect(next(["x", "y"], "unread")).toBe("x y")
  })

  it("more than max rows at once (a page of older ones, a bulk archive) don't move", () => {
    const { next } = list(2)
    next(["a"])
    expect(next(["a", "b", "c", "d"])).toBe("a b c d")
    expect(next(["a"])).toBe("a")
    expect(next(["n", "a"])).toBe("n+ a")
  })

  it("counts an arrival once, however often the list renders while it plays", () => {
    const rows = [
      { key: "n", motion: "enter" as const },
      { key: "a", motion: "stay" as const },
    ]
    const first = freshArrivals(new Set(), rows)
    expect(first.fresh).toBe(1)
    expect(freshArrivals(first.entering, [...rows]).fresh).toBe(0)
    expect(freshArrivals(first.entering, [{ key: "m", motion: "enter" }, ...rows]).fresh).toBe(1)
  })

  it("waits for the theme's own timing, whatever a skin sets", () => {
    expect(motionMs(() => "")).toBe(280)
    expect(motionMs((n) => (n === "--duration-slow" ? "400ms" : "200ms"))).toBe(440)
    expect(motionMs((n) => (n === "--duration-base" ? "0.5s" : "240ms"))).toBe(540)
  })

  it("MotionRow folds through its grid row; a leaving row can't be reached", () => {
    const row = (motion: "enter" | "stay" | "leave") => renderToString(h(MotionRow, { motion, children: h("button", null, "归档") }))
    // The column is the list's width, not its longest line's: a bare `grid` pushed what's on the right out of the list.
    expect(row("stay")).toMatch(/^<div data-motion="stay" class="grid grid-cols-\[minmax\(0,1fr\)\]"><div class="min-h-0">/)
    expect(row("enter")).toContain("animate-row-in")
    expect(row("enter")).toContain("overflow-hidden")
    expect(row("leave")).toContain("animate-row-out")
    expect(row("leave")).toMatch(/^<div[^>]* inert=""/)
    expect(row("stay")).not.toContain("inert")
  })
})
