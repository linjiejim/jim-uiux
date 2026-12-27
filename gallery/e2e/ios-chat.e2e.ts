import { expect, test } from "@playwright/test"
import { open } from "./helpers"

// The one thing on the iOS pages that a still picture can't show (references/ios/chat.md「等待和到达」).
test("an answer lands whole and is read from its question down", async ({ page }) => {
  await open(page, "ios-chat")
  const log = page.getByRole("log")
  await page.getByRole("button", { name: "发送" }).click()
  await expect(log.getByText("正在回复…")).toBeVisible()
  await expect(log.getByText("三个方向，路程都在两小时内。")).toBeVisible({ timeout: 5000 })
  await expect(log.getByText("正在回复…")).toHaveCount(0)
  const top = await log.evaluate((el) => {
    const mine = el.querySelectorAll<HTMLElement>("[data-mine]")
    return mine[mine.length - 1].getBoundingClientRect().top - el.getBoundingClientRect().top
  })
  expect(top).toBeGreaterThanOrEqual(0)
  expect(top).toBeLessThan(40)
  // the end is further down: the way there is offered, and works
  await page.getByRole("button", { name: "回到最新" }).click()
  await expect.poll(() => log.evaluate((el) => Math.round(el.scrollHeight - el.clientHeight - el.scrollTop))).toBeLessThan(2)
})

test("scrolled away while waiting, the view stays where it is", async ({ page }) => {
  await open(page, "ios-chat")
  const log = page.getByRole("log")
  const send = page.getByRole("button", { name: "发送" })
  await send.click()
  await expect(log.getByText("三个方向，路程都在两小时内。")).toBeVisible({ timeout: 5000 })
  await send.click()
  await expect(log.getByText("正在回复…")).toBeVisible()
  await log.hover()
  await page.mouse.wheel(0, -2000)
  await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBe(0)
  await expect(log.getByText("把海边挪到周日", { exact: false })).toBeAttached({ timeout: 5000 })
  expect(await log.evaluate((el) => el.scrollTop)).toBe(0)
})
