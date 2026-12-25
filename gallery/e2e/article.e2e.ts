import { expect, test, type Page } from "@playwright/test"

// The long article on Layouts, in its own window: which form the contents take by width, and
// where a jump lands. Measured in the page, because clipping and offsets don't show in the code.
async function openArticle(page: Page, width: number, hash = "") {
  await page.setViewportSize({ width, height: 800 })
  await page.goto(`/?frame=article&lang=zh${hash}`)
  await expect(page.locator(".article h2").first()).toBeVisible()
}
const top = (page: Page, id: string) => page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top))
const contents = (page: Page) => page.getByRole("navigation", { name: "本页内容" })

test("1280: the contents sit beside the text, and the two are centered as one group", async ({ page }) => {
  await openArticle(page, 1280)
  await expect(contents(page)).toBeVisible()
  const [text, aside] = await Promise.all([page.locator("main").boundingBox(), contents(page).boundingBox()])
  const left = text!.x
  const right = 1280 - (aside!.x + aside!.width)
  expect(Math.abs(left - right)).toBeLessThanOrEqual(16) // a scrollbar's worth
})

test("a press lands the heading under the header, updates the address and works twice", async ({ page }) => {
  await openArticle(page, 1280)
  const link = contents(page).getByRole("link", { name: "浇水看土，不看日历" })
  for (let i = 0; i < 2; i++) {
    await link.click()
    await expect.poll(() => top(page, "water")).toBe(80)
    expect(new URL(page.url()).hash).toBe("#water")
    await expect(link).toHaveAttribute("aria-current", "location")
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  }
})

test("375: scrolling down swaps the header for the title, which opens the contents", async ({ page }) => {
  await openArticle(page, 375)
  await expect(contents(page)).toBeHidden()
  await page.mouse.wheel(0, 700)
  const bar = page.getByRole("button", { name: "窗台上的香草" })
  await expect(bar).toBeInViewport()
  await bar.click()
  await expect(contents(page)).toBeVisible()
  // Esc closes it and gives the focus back
  await page.keyboard.press("Escape")
  await expect(contents(page)).toBeHidden()
  await expect(bar).toBeFocused()
  // scrolling up brings the header back
  await page.mouse.wheel(0, -200)
  await expect(bar).not.toBeInViewport()
  await expect(page.getByRole("link", { name: "苗圃" })).toBeInViewport()
})

test("no sideways scroll at any width", async ({ page }) => {
  for (const width of [1280, 800, 375, 320]) {
    await openArticle(page, width)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  }
})
