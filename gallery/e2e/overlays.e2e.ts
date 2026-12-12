import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"
import { open } from "./helpers"

// A visible wrapper can still contain text that paints offscreen, or sit behind a scrim.
async function fits(layer: Locator, boundary?: Locator) {
  await expect(layer).toBeVisible()
  const box = boundary && await boundary.boundingBox()
  await expect.poll(() => layer.evaluate((el, b) => {
    const r = el.getBoundingClientRect()
    const { x, y, width, height } = b ?? { x: 0, y: 0, width: innerWidth, height: innerHeight }
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return {
      gutter: Math.min(r.left - x, x + width - r.right, r.top - y, y + height - r.bottom) >= 7,
      text: el.scrollWidth <= el.clientWidth + 1,
      onTop: el.contains(hit) && !el.closest('[aria-hidden="true"]'),
    }
  }, box)).toEqual({ gutter: true, text: true, onTop: true })
}

test("long tooltips flip at all four edges and reflow on resize and larger text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 })
  await page.goto("/e2e/overlays.html")
  const tip = page.locator("[role=tooltip]")
  for (const [side, flipped] of Object.entries({ top: "bottom", bottom: "top", left: "right", right: "left" })) {
    const button = page.getByRole("button", { name: side })
    await button.focus()
    await expect(tip).toHaveAttribute("data-side", flipped)
    await fits(tip)
    await expect(button).toHaveAccessibleDescription(/日本語版.*1025_Final/)
    await expect(button).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(tip).toHaveCount(0)
  }
  await page.getByRole("button", { name: "宽触发器" }).focus()
  await expect(tip).toHaveAttribute("data-side", /top|bottom/)
  await fits(tip)
  await page.keyboard.press("Escape")
  await expect(tip).toHaveCount(0)
  await page.getByRole("button", { name: "top" }).hover()
  await fits(tip)
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%" })
  await page.setViewportSize({ width: 280, height: 420 })
  await fits(tip)
  await tip.hover()
  await expect(tip).toBeVisible()
})

test("a scrolling dialog clips neither portal, only the opted-in tooltip stays inside its body", async ({ page, browserName }) => {
  const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab"
  await page.goto("/e2e/overlays.html")
  const opener = page.getByRole("button", { name: "查看项目" })
  await opener.press("Enter")
  const dialog = page.getByRole("dialog")
  const scroll = dialog.getByTestId("scroll")
  const tip = page.locator("[role=tooltip]")
  await dialog.getByRole("button", { name: "默认" }).focus()
  await fits(tip)
  await expect.poll(async () => {
    const t = (await tip.boundingBox())!
    const d = (await dialog.boundingBox())!
    return t.x + t.width > d.x + d.width
  }).toBe(true)
  await page.keyboard.press(tab)
  const bounded = dialog.getByRole("button", { name: "限制" })
  await expect(bounded).toBeFocused()
  await expect(bounded).toHaveAccessibleDescription(/ProjectArchive/)
  await expect(tip).toHaveCount(1) // the previous tip has finished fading out
  await fits(tip, scroll)
  await expect(dialog.getByRole("tooltip")).toHaveCount(0)
  await scroll.evaluate((el) => { el.scrollTop = 180 })
  await expect(tip).toHaveCount(0)
  await scroll.evaluate((el) => { el.scrollTop = 0 })
  const trigger = dialog.getByRole("button", { name: "摘要", exact: true })
  await trigger.click()
  const popover = page.getByRole("dialog", { name: "项目摘要" })
  await expect(popover.getByRole("button", { name: "返回" })).toBeFocused()
  await page.keyboard.press(tab)
  await fits(tip)
  await page.keyboard.press("Escape")
  await expect(tip).toHaveCount(0)
  await expect(popover.getByRole("button", { name: "复制摘要" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(opener).toBeFocused()
})

test("select and popover wrap long identifiers and reveal keyboard focus in short windows", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 350 })
  await page.goto("/e2e/overlays.html")
  const picker = page.getByRole("combobox")
  await picker.click()
  const list = page.getByRole("listbox")
  await fits(list)
  await page.keyboard.press("End")
  const last = list.getByRole("option").last()
  await expect(last).toBeFocused()
  await expect(last).toBeInViewport({ ratio: 0.95 })
  await page.keyboard.press("Enter")
  await expect(picker).toHaveText("项目 8")
  await page.getByRole("button", { name: "所有项目" }).click()
  const panel = page.getByRole("dialog")
  await fits(panel)
  const action = panel.getByRole("button")
  await expect(action).toBeFocused()
  await expect(action).toBeInViewport({ ratio: 0.95 })
})

for (const name of ["城市", "成员"]) {
  test(`short viewport · ${name} exposes a named search dialog with a scrolling list`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 420 })
    await page.goto("/?lang=zh#/forms")
    const trigger = page.getByRole("combobox", { name })
    await trigger.evaluate((el) => el.scrollIntoView({ block: "center" }))
    await trigger.press("ArrowDown")
    const popup = page.getByRole("dialog", { name })
    const search = popup.getByRole("combobox", { name: "搜索" })
    const list = popup.getByRole("listbox")
    await expect(list.getByRole("option").nth(5)).toBeAttached()
    await expect(search).toBeFocused()
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
    await expect(trigger).toHaveAttribute("aria-controls", (await popup.getAttribute("id"))!)
    await expect(search).toHaveAttribute("aria-controls", (await list.getAttribute("id"))!)
    await fits(popup)
    await search.press("End")
    await expect(list.getByRole("option").last()).toBeInViewport({ ratio: 0.95 })
    await expect(search).toBeInViewport({ ratio: 1 })
    const { violations } = await new AxeBuilder({ page }).include("[data-radix-popper-content-wrapper]").analyze()
    expect(violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id)).toEqual([])
    if (name === "成员") {
      await search.press("Escape")
      await expect(trigger).toBeFocused()
      await trigger.press("ArrowDown")
      await expect(search).toBeFocused()
      const first = list.getByRole("option").first()
      await expect(first).toBeInViewport({ ratio: 0.95 })
      await expect(search).toHaveAttribute("aria-activedescendant", (await first.getAttribute("id"))!)
      const before = await trigger.innerText()
      await search.fill("错")
      await expect(list.getByRole("option").first()).toBeDisabled()
      await search.press("Enter")
      await expect(trigger).toHaveText(before)
      await expect(popup.getByRole("alert")).toContainText("搜索失败")
      await popup.getByRole("button", { name: "重试" }).click()
      await expect(search).toBeFocused()
      await search.fill("无")
      await expect(popup.getByRole("status")).toHaveText("没有匹配的选项")
    }
    await page.keyboard.press("Escape")
    await expect(trigger).toBeFocused()
  })
}

for (const kind of ["dropdown", "context"]) {
  test(`${kind} · Escape returns to the submenu trigger before dismissing the menu`, async ({ page }) => {
    await open(page, "data", { name: "phone", width: 375 })
    await page.setViewportSize({ width: 320, height: 520 })
    await page.evaluate(() => { document.documentElement.style.fontSize = "175%" })
    const more = page.getByRole("button", { name: /首页改版.fig.*更多操作/ }).last()
    if (kind === "dropdown") await more.press("Enter")
    else await more.locator("..").click({ button: "right" })
    const sub = page.getByRole("menuitem", { name: "移到" })
    await sub.press("ArrowRight")
    const menus = page.getByRole("menu")
    await expect(menus).toHaveCount(2)
    await fits(menus.last())
    await expect(menus.last().getByRole("menuitem").first()).toBeInViewport({ ratio: 0.95 })
    await page.keyboard.press("Escape")
    await expect(menus).toHaveCount(1)
    await expect(sub).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(menus).toHaveCount(0)
    if (kind === "dropdown") await expect(more).toBeFocused()
  })
}

test("bottom sheet keeps Tab inside, honors reduced motion and returns focus", async ({ page, browserName }) => {
  const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab"
  await open(page, "overlays", { name: "phone", width: 375, reducedMotion: true })
  const share = page.getByRole("button", { name: "分享", exact: true })
  await share.press("Enter")
  const sheet = page.getByRole("dialog")
  await expect(sheet).toBeFocused()
  await expect(sheet).toHaveCSS("animation-name", "jim-fade-in")
  await page.keyboard.press(tab)
  await expect(sheet.getByRole("button", { name: "复制链接" })).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(sheet.getByRole("button", { name: "取消" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(share).toBeFocused()
})

test("a bounded tooltip on CopyButton preserves the copy action and its feedback", async ({ page }) => {
  await open(page, "overlays")
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (text: string) => { document.body.dataset.copied = text },
    })
  })
  await page.getByRole("button", { name: /项目成员/ }).click()
  const dialog = page.getByRole("dialog")
  const copy = dialog.getByRole("button", { name: "复制邀请链接" })
  await copy.hover()
  await fits(page.getByRole("tooltip"), dialog)
  await copy.click()
  await expect(page.locator("body")).toHaveAttribute("data-copied", "https://example.com/invite/demo")
  await expect(dialog.getByRole("button", { name: "已复制" })).toBeVisible()
})

test("long confirmation text scrolls without moving the focused action offscreen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 320 })
  await page.goto("/e2e/overlays.html")
  const opener = page.getByRole("button", { name: "删除项目" })
  await opener.press("Enter")
  const dialog = page.getByRole("alertdialog")
  await fits(dialog)
  const cancel = dialog.getByRole("button", { name: "取消" })
  await expect(cancel).toBeFocused()
  await expect(cancel).toBeInViewport({ ratio: 1 })
  const body = dialog.locator("div[tabindex='0']")
  await expect(body).toBeVisible()
  await page.keyboard.press("Shift+Tab")
  await expect(body).toBeFocused()
  await page.keyboard.press("End")
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await page.keyboard.press("Escape")
  await expect(opener).toBeFocused()
})
