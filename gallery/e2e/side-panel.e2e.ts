import { expect, test, type Page } from "@playwright/test"

// A panel beside the page (the frame on the Layouts page): a docked column or a SideSheet by window width,
// and what the app shell's sidebar does about it. Window widths can't be had in a unit test.
async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 800 })
  await page.goto("/?frame=side-panel&lang=zh")
  await page.locator("h1").waitFor()
}

const shell = (page: Page) => page.locator("[data-sidebar]")
const docked = (page: Page) => page.getByRole("complementary", { name: "笔记" })
const toggle = (page: Page) => page.getByRole("button", { name: "笔记", exact: true })

test("from 1440 the panel docks beside the page and the sidebar is left alone", async ({ page }) => {
  await open(page, 1440)
  await expect(docked(page)).toBeVisible()
  await expect(shell(page)).toHaveAttribute("data-sidebar", "open")
  expect((await docked(page).boundingBox())!.width).toBe(400)
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("under 1440 a docked panel holds the sidebar on its rail, until the user unfolds it", async ({ page }) => {
  await open(page, 1300)
  await expect(docked(page)).toBeVisible()
  await expect(shell(page)).toHaveAttribute("data-sidebar", "collapsed")

  await page.getByRole("button", { name: "展开侧边栏" }).click()
  await expect(shell(page)).toHaveAttribute("data-sidebar", "open")
  await expect(docked(page)).toBeVisible()

  // closing the panel leaves the sidebar as the user has it; the next time it docks, it makes room again
  await page.getByRole("button", { name: "关闭笔记" }).click()
  await expect(docked(page)).toHaveCount(0)
  await expect(shell(page)).toHaveAttribute("data-sidebar", "open")
  await toggle(page).click()
  await expect(shell(page)).toHaveAttribute("data-sidebar", "collapsed")
  await page.getByRole("button", { name: "关闭笔记" }).click()
  await expect(shell(page)).toHaveAttribute("data-sidebar", "open")
})

test("below 1280 the panel opens in a sheet from the right, and closing gives focus back", async ({ page }) => {
  await open(page, 800)
  // a sheet never opens by itself
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(docked(page)).toHaveCount(0)

  await toggle(page).press("Enter")
  const sheet = page.getByRole("dialog", { name: "笔记" })
  await expect(sheet).toBeFocused()
  await expect(sheet).toHaveCSS("animation-name", "jim-slide-in-right")
  // once it has slid in: 400 wide, the window's height, against the right edge
  await expect.poll(async () => Math.round((await sheet.boundingBox())!.x)).toBe(400)
  const box = (await sheet.boundingBox())!
  expect([Math.round(box.width), box.height]).toEqual([400, 800])

  await page.keyboard.press("Escape")
  await expect(sheet).toHaveCount(0)
  await expect(toggle(page)).toBeFocused()
})

test("on a phone it rises from the bottom to 92% of the window, and its own close button closes it", async ({ page }) => {
  await open(page, 375)
  await toggle(page).press("Enter")
  const sheet = page.getByRole("dialog", { name: "笔记" })
  // the sheet takes focus, not the field at its foot: no keyboard until the reader wants one
  await expect(sheet).toBeFocused()
  await expect(sheet).toHaveCSS("animation-name", "jim-slide-in-up")
  await expect(sheet).toHaveCSS("border-top-left-radius", "24px")
  await expect.poll(async () => (await sheet.boundingBox())!.y).toBe(64)
  const box = (await sheet.boundingBox())!
  expect([box.x, box.width, box.height]).toEqual([0, 375, 736])
  await expect(sheet.getByRole("textbox", { name: "写一条笔记" })).toBeInViewport({ ratio: 1 })

  await sheet.getByRole("button", { name: "关闭笔记" }).click()
  await expect(sheet).toHaveCount(0)
  await expect(toggle(page)).toBeFocused()
})
