/** SideSheet: where a panel goes by window width, what the sheet takes from the visible viewport; server render. */
import { createElement as h } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { DOCK_MIN, INSPECTOR_WIDTH } from "@/registry/jim/ui/drawer"
import { PANEL_DOCK_MIN, PANEL_ROOMY_MIN, SideSheet, sheetFit, useSidePanel } from "@/registry/jim/ui/side-sheet"

describe("side sheet", () => {
  it("docks from xl, and has room for the sidebar too where an inspector docks", () => {
    expect(PANEL_DOCK_MIN).toBe(1280)
    expect(PANEL_ROOMY_MIN).toBe(DOCK_MIN)
    // why these two: a narrow page (720 + its padding) keeps its full width beside a panel of the default width
    const page = 720 + 2 * 24
    // with the sidebar on its 56 rail, from where the panel docks
    expect(56 + page + INSPECTOR_WIDTH.default).toBeLessThanOrEqual(PANEL_DOCK_MIN)
    // with the 240 sidebar unfolded, from where the sidebar is left alone; not before
    expect(240 + page + INSPECTOR_WIDTH.default).toBeLessThanOrEqual(PANEL_ROOMY_MIN)
    expect(240 + page + INSPECTOR_WIDTH.default).toBeGreaterThan(PANEL_DOCK_MIN)
  })

  it("takes the visible height, and lifts its foot by what the keyboard covers", () => {
    // no keyboard: the visible viewport is the window
    expect(sheetFit(800, { height: 800, offsetTop: 0 })).toEqual({ height: 800, lift: 0 })
    // iOS: the keyboard covers 336 at the bottom, the window keeps its size
    expect(sheetFit(800, { height: 464, offsetTop: 0 })).toEqual({ height: 464, lift: 336 })
    // the page was scrolled up under the keyboard by 100: the visible part ends 236 above the window's foot
    expect(sheetFit(800, { height: 464, offsetTop: 100 })).toEqual({ height: 464, lift: 236 })
    // a pinch-zoomed page can report more than the window: never below the foot
    expect(sheetFit(800, { height: 500, offsetTop: 400 }).lift).toBe(0)
  })

  it("on the server nothing is docked, nothing is open and the sidebar is left alone", () => {
    let seen: ReturnType<typeof useSidePanel> | undefined
    function Probe() {
      seen = useSidePanel(true)
      return null
    }
    renderToString(h(Probe))
    expect(seen).toMatchObject({ wide: false, docked: false, sheet: true, rail: false })
  })

  it("closed, it renders nothing", () => {
    expect(renderToString(h(SideSheet, { open: false, onOpenChange: () => {}, label: "笔记", children: h("p", null, "正文") }))).toBe("")
  })
})
