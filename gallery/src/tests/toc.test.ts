/** Toc: which section counts as being read, what the three forms render, and that .article stays on the tokens. */
import fs from "node:fs"
import { createElement as h } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TocAside, TocBar, TocButton, TocList, currentHeading, type TocItem } from "@/registry/jim/ui/toc"

const items: TocItem[] = [
  { id: "光", text: "先看光" },
  { id: "lamp", text: "补光灯", level: 3 },
  { id: "water", text: "浇水" },
]

describe("current section", () => {
  const line = 120
  it("is the last heading that has passed the line", () => {
    expect(currentHeading([{ id: "a", top: -900 }, { id: "b", top: 80 }, { id: "c", top: 600 }], line)).toBe("b")
  })
  it("stays on a section longer than the window, where no heading is in view", () => {
    expect(currentHeading([{ id: "a", top: -900 }, { id: "b", top: 1400 }], line)).toBe("a")
  })
  it("is none above the first heading, and none without headings", () => {
    expect(currentHeading([{ id: "a", top: 300 }], line)).toBeUndefined()
    expect(currentHeading([], line)).toBeUndefined()
  })
})

describe("contents list", () => {
  it("links to every heading, with ids that need it encoded", () => {
    const html = renderToString(h(TocList, { items }))
    expect(html).toContain(`href="#${encodeURIComponent("光")}"`)
    expect(html).toContain('href="#lamp"')
  })
  it("marks the section being read for screen readers, and by weight as well as colour", () => {
    const html = renderToString(h(TocList, { items, active: "water" }))
    expect(html.match(/aria-current="location"/g)).toHaveLength(1)
    expect(html).toMatch(/aria-current="location"[^>]*font-medium|font-medium[^>]*aria-current="location"/)
  })
  it("leaves the column and the button out when there is nothing to choose from", () => {
    const one = items.slice(0, 1)
    expect(renderToString(h(TocAside, { items: one }))).toBe("")
    expect(renderToString(h(TocButton, { items: one }))).toBe("")
  })
})

describe("title bar", () => {
  it("is inert while it is off screen", () => {
    expect(renderToString(h(TocBar, { title: "窗台上的香草", items, shown: false }))).toContain("inert")
    expect(renderToString(h(TocBar, { title: "窗台上的香草", items, shown: true }))).not.toContain("inert")
  })
  it("is a plain title when the page has no sections", () => {
    const html = renderToString(h(TocBar, { title: "短文", items: [], shown: true }))
    expect(html).toContain("短文")
    expect(html).not.toContain("<button")
  })
})

describe("article styles", () => {
  const css = fs.readFileSync("src/registry/jim/theme/article.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
  it("takes every colour from the theme", () => {
    expect(css.match(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/gi) ?? []).toEqual([])
  })
  it("sizes text from the scale, code in a line of text aside", () => {
    const sizes = [...css.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1])
    expect(sizes.filter((v) => !v.startsWith("var(--text-") && v !== "0.875em")).toEqual([])
  })
  it("sits in the components layer, so a utility class on an element wins", () => {
    expect(css.trim().startsWith("@layer components {")).toBe(true)
  })
})
