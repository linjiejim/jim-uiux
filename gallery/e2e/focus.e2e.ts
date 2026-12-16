import { expect, test } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { open } from "./helpers"

// Where focus rings are drawn and when they light up (tokens.md「焦点与禁用」, 1.13.0).

/**
 * What is wrong with the focused element's ring: cut off by an ancestor that clips, or reaching into
 * another control next to it. Empty when it fits, or when no ring is showing.
 */
async function ringProblems(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) return ["nothing focused"]
    const cs = getComputedStyle(el)
    if (cs.outlineStyle === "none" || cs.outlineColor === "rgba(0, 0, 0, 0)") return []
    const out = Math.max(0, parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset))
    const r = el.getBoundingClientRect()
    const ring = { left: r.left - out, right: r.right + out, top: r.top - out, bottom: r.bottom + out }
    const name = (n: Element) => `${n.tagName.toLowerCase()}${n.getAttribute("aria-label") ? `[${n.getAttribute("aria-label")}]` : ""}.${String(n.className).slice(0, 60)}`
    const problems: string[] = []
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a)
      if (s.overflowX === "visible" && s.overflowY === "visible") continue
      const b = a.getBoundingClientRect()
      const box = {
        left: b.left + parseFloat(s.borderLeftWidth),
        right: b.right - parseFloat(s.borderRightWidth),
        top: b.top + parseFloat(s.borderTopWidth),
        bottom: b.bottom - parseFloat(s.borderBottomWidth),
      }
      if (ring.left < box.left - 0.5 || ring.right > box.right + 0.5 || ring.top < box.top - 0.5 || ring.bottom > box.bottom + 0.5)
        problems.push(`clipped by ${name(a)}`)
    }
    const focusable = "a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1']), [role=tab], [role=radio]"
    // neighbours: the controls in the same row or list (up to the grandparent: li > a in a ul, tr in a tbody)
    const scope = el.parentElement?.parentElement ?? document.body
    for (const n of scope.querySelectorAll<HTMLElement>(focusable)) {
      if (n === el || n.contains(el) || el.contains(n)) continue
      const b = n.getBoundingClientRect()
      if (!b.width || !b.height) continue
      const ix = Math.min(ring.right, b.right) - Math.max(ring.left, b.left)
      const iy = Math.min(ring.bottom, b.bottom) - Math.max(ring.top, b.top)
      if (ix > 0.5 && iy > 0.5) problems.push(`reaches into ${name(n)}`)
    }
    return problems
  })
}

/** Focus `target` as the keyboard would (a key first, so the ring shows), then check its ring. */
async function checkRing(page: Page, target: Locator) {
  await page.keyboard.press("Tab")
  await target.focus()
  await expect(target).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.dataset.modality)).toBe("keyboard")
  expect(await ringProblems(page), await target.evaluate((n) => n.outerHTML.slice(0, 160))).toEqual([])
}

const more = { name: "more contrast", more: true }

test("a press leaves no ring behind; the next key brings it back", async ({ page }) => {
  await open(page, "buttons")
  await page.locator("main button").first().click()
  await expect(page.locator("html")).toHaveAttribute("data-modality", "pointer")
  // focus the browser counts as visible though a press gave it (as when a component moves focus by script)
  const pressed = await page.evaluate(() => {
    const b = document.querySelectorAll<HTMLElement>("main button")[1]
    b.focus({ focusVisible: true } as FocusOptions)
    return b.matches(":focus-visible")
  })
  expect(pressed).toBe(true)
  // read after the ring's colour transition (transition-colors) has run
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.activeElement!).outlineColor)).toBe("rgba(0, 0, 0, 0)")
  await page.keyboard.press("Tab")
  await expect(page.locator("html")).toHaveAttribute("data-modality", "keyboard")
  expect(await page.evaluate(() => document.activeElement!.matches(":focus-visible"))).toBe(true)
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.activeElement!).outlineColor)).not.toBe("rgba(0, 0, 0, 0)")
  // a shortcut keeps the mode it found
  await page.mouse.click(5, 5)
  await page.keyboard.press("ControlOrMeta+a")
  await expect(page.locator("html")).toHaveAttribute("data-modality", "pointer")
})

test("sidebar items keep their ring inside", async ({ page }) => {
  await open(page, "principles", more)
  const items = page.locator("aside nav a, aside nav button")
  for (const i of [0, 1, 2]) await checkRing(page, items.nth(i))
})

test("tabs and segmented options keep their ring clear", async ({ page }) => {
  await open(page, "data", more)
  await checkRing(page, page.getByRole("tab").first())
  // Segmented options (ToggleGroup items say on / off; radio groups say checked)
  const option = page.locator("[role=radio][data-state=on], [role=radio][data-state=off]")
  await checkRing(page, option.first())
  await checkRing(page, option.nth(1))
})

test("table pages, filter chips and rows keep their ring clear", async ({ page }) => {
  await open(page, "crud", more)
  await expect(page.locator("tbody tr").first()).toHaveText(/\S/)
  await checkRing(page, page.locator("tbody tr").first())
  const next = page.getByRole("button", { name: "下一页" })
  if (await next.count()) await checkRing(page, next)
  const chip = page.locator("main .border-dashed button").first()
  if (await chip.count()) await checkRing(page, chip)
})

test("summary rows on a phone keep their ring inside", async ({ page }) => {
  await open(page, "crud", { name: "phone more", width: 375, more: true })
  const row = page.locator("main ul li[tabindex]").first()
  await expect(row).toHaveText(/\S/)
  await checkRing(page, row)
})
