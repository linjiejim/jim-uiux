import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"
import { open } from "./helpers"

/*
 * The phones on the mobile pages really work (src/gallery/phone): what a still picture can't show
 * is checked here by hand, on both platforms. The rules are references/mobile/*.md.
 */

type Os = "ios" | "android"

const phoneBy = (page: Page, label: string) => page.getByRole("group", { name: label }).first()
/** The overview's phone on this platform. */
const overview = async (page: Page, os: Os) => {
  await open(page, "app")
  const phone = phoneBy(page, os === "ios" ? "iPhone 上的演示 App" : "安卓上的演示 App")
  await phone.scrollIntoViewIfNeeded()
  await phone.hover()
  return phone
}
const at = async (page: Page, route: string, os: Os, label: string) => {
  await open(page, `${route}?os=${os}`)
  const phone = phoneBy(page, label)
  await phone.scrollIntoViewIfNeeded()
  await phone.hover()
  return phone
}
/** A drag across part of the phone, in shares of its width and height. */
async function swipe(page: Page, phone: Locator, from: [number, number], to: [number, number], { release = true, slow = true } = {}) {
  // a press on something still moving may have scrolled the page
  await phone.evaluate((el) => el.scrollIntoView({ block: "center" }))
  const b = (await phone.boundingBox())!
  const p = ([x, y]: [number, number]) => [b.x + b.width * x, b.y + b.height * y] as const
  const [x0, y0] = p(from)
  const [x1, y1] = p(to)
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8)
    if (slow) await page.waitForTimeout(16)
  }
  if (slow) await page.waitForTimeout(100)
  if (release) await page.mouse.up()
}
/** Press something in a phone, for as long as a person does: what slides away from under the finger is missed. The first press is also what wakes it. */
const press = async (phone: Locator, name: string | RegExp, role: "button" | "menuitem" | "tab" | "radio" = "button") => phone.getByRole(role, { name }).last().click({ delay: 90 })

for (const os of ["ios", "android"] as const)
  test.describe(os, () => {
    test("a trip opens, and going back leads where it came from", async ({ page }) => {
      const phone = await overview(page, os)
      await press(phone, /^山里露营/)
      await expect(phone.getByText("北坡营地")).toBeVisible()
      await press(phone, "返回")
      await expect(phone.getByText("北坡营地")).toHaveCount(0)
      await expect(phone.getByRole("tab", { name: "行程" })).toBeVisible()
    })

    test("a row's actions: swiped open, all the way, undone, and in the menu", async ({ page }) => {
      const phone = await overview(page, os)
      const row = phone.getByRole("button", { name: /^山里露营/ })
      const y = async () => {
        const [p, r] = [(await phone.boundingBox())!, (await row.boundingBox())!]
        return (r.y + r.height / 2 - p.y) / p.height
      }
      await swipe(page, phone, [0.8, await y()], [0.4, await y()])
      await expect(phone.getByRole("button", { name: "归档", exact: true })).toBeVisible()
      // pressed while open, a row shuts and doesn't open its page
      await row.click({ position: { x: 170, y: 20 } })
      await expect(phone.getByRole("button", { name: "归档", exact: true })).toBeHidden()
      await expect(phone.getByText("北坡营地")).toHaveCount(0)
      await page.waitForTimeout(280)
      // not from the very edge: that is Android's own way back
      await swipe(page, phone, [0.88, await y()], [0.04, await y()])
      await expect(row).toHaveCount(0)
      await press(phone, "撤销")
      await expect(row).toBeVisible()
      await row.click({ button: "right" })
      await press(phone, "归档", "menuitem")
      await expect(row).toHaveCount(0)
    })

    test("pictures scroll sideways and never go back", async ({ page }) => {
      const phone = await overview(page, os)
      await press(phone, /^海边两天/)
      const pic = phone.getByRole("button", { name: "看大图：日落" })
      await expect(pic).toBeVisible()
      await page.waitForTimeout(300)
      const before = (await pic.boundingBox())!.x
      const share = async () => {
        const [p, r] = [(await phone.boundingBox())!, (await pic.boundingBox())!]
        return (r.y + r.height / 2 - p.y) / p.height
      }
      await swipe(page, phone, [0.7, await share()], [0.4, await share()])
      expect((await pic.boundingBox())!.x).toBeLessThan(before - 40)
      // to the right, past the strip's end: it is still the strip's
      await swipe(page, phone, [0.3, await share()], [0.9, await share()])
      await expect(phone.getByText("南边的长沙滩")).toBeVisible()
      await pic.click()
      await expect(phone.getByRole("group", { name: "看图，第 2 张，共 4 张" })).toBeVisible()
      await page.waitForTimeout(280)
      await swipe(page, phone, [0.7, 0.5], [0.2, 0.5])
      await expect(phone.getByRole("group", { name: "看图，第 3 张，共 4 张" })).toBeVisible()
      await page.waitForTimeout(280)
      await swipe(page, phone, [0.5, 0.4], [0.5, 0.75])
      await expect(phone.getByRole("group", { name: /看图/ })).toHaveCount(0)
      await expect(phone.getByText("南边的长沙滩")).toBeVisible()
    })

    test("a menu, then the question, then undo", async ({ page }) => {
      const phone = await overview(page, os)
      const more = phone.getByRole("button", { name: "更多" })
      await more.click()
      const menu = phone.getByRole("menu")
      await expect(menu).toBeVisible()
      // beside its button, not in the middle of the screen
      const [m, b] = [(await menu.boundingBox())!, (await more.boundingBox())!]
      expect(Math.abs(m.x + m.width - (b.x + b.width))).toBeLessThan(20)
      expect(m.y - b.y).toBeLessThan(80)
      await press(phone, "清空已结束的", "menuitem")
      const ask = phone.getByRole("alertdialog", { name: "清空 3 个已结束的行程？" })
      await expect(ask).toBeVisible()
      const [a, p] = [(await ask.boundingBox())!, (await phone.boundingBox())!]
      const middle = Math.abs(a.y + a.height / 2 - (p.y + p.height / 2)) < 60
      expect(middle).toBe(os === "android")
      await press(phone, "清空行程")
      await expect(phone.getByRole("button", { name: /^赶一次早潮/ })).toHaveCount(0)
      await press(phone, "撤销")
      await expect(phone.getByRole("button", { name: /^赶一次早潮/ })).toBeVisible()
    })

    test("the assistant knows the page; asked, it answers whole", async ({ page }) => {
      const phone = await overview(page, os)
      await press(phone, /^海边两天/)
      await press(phone, "问助手，关于海边两天")
      const sheet = phone.getByRole("dialog")
      await expect(sheet.getByText("关于：海边两天")).toBeVisible()
      await press(sheet, "这两天会下雨吗？")
      await expect(sheet.getByText("正在回复…")).toBeVisible()
      await expect(sheet.getByText(/周六下午有一阵小雨/)).toBeVisible({ timeout: 6000 })
      await expect(sheet.getByText("正在回复…")).toHaveCount(0)
      // the subject went with that one message
      await expect(sheet.getByRole("button", { name: "不带上这个" })).toHaveCount(0)
      // pulled down by its header it goes, and the trip is still there
      const [p, s] = [(await phone.boundingBox())!, (await sheet.boundingBox())!]
      const top = (s.y - p.y + 14) / p.height
      await swipe(page, phone, [0.4, top], [0.4, top + 0.5])
      await expect(sheet).toHaveCount(0)
      await expect(phone.getByText("南边的长沙滩")).toBeVisible()
    })

    test("writing: the keyboard comes up, its keys type, and pressing elsewhere puts it away", async ({ page }) => {
      const phone = await at(page, "app-chat", os, "一段对话：右边是自己的问题，下面是助手的回答和一张等确认的提议卡")
      const one = phone
      const field = one.getByRole("textbox", { name: "给助手发消息" })
      // measured in the phone: presses may scroll the page
      const y = async () => (await field.boundingBox())!.y - (await one.boundingBox())!.y
      const low = await y()
      await field.click()
      await expect.poll(y).toBeLessThan(low - 150)
      await one.locator("button", { hasText: "来几张照片" }).click({ delay: 90 })
      await expect(field).toHaveValue("来几张照片")
      await one.locator("button", { hasText: /^q$/ }).click({ delay: 90 })
      await expect(field).toHaveValue("来几张照片q")
      await page.keyboard.press("Backspace")
      await expect(field).toBeFocused()
      await press(one, "发送")
      await expect(field).toHaveValue("")
      await expect(one.getByRole("button", { name: "看大图：海边" })).toBeVisible({ timeout: 6000 })
      await one.getByRole("log").click({ position: { x: 120, y: 160 } })
      await expect.poll(async () => Math.round((await y()) - low)).toBeGreaterThan(-4)
    })

    test("a proposal changes nothing before a yes, and the yes can be undone", async ({ page }) => {
      const phone = await at(page, "app-chat", os, "提议卡，两个按钮等你决定")
      await press(phone, "加进行程")
      await expect(phone.getByText("已加进行程").first()).toBeVisible()
      await expect(phone.getByRole("button", { name: "加进行程" })).toHaveCount(0)
      await press(phone, "撤销")
      await expect(phone.getByRole("button", { name: "加进行程" })).toBeVisible()
    })

    test("a long answer is read from its question down; scrolled away, the view stays", async ({ page }) => {
      const phone = await at(page, "app-chat", os, "刚发出去，下面一行正在回复")
      const log = phone.getByRole("log")
      await log.click({ position: { x: 60, y: 200 } })
      await expect(phone.getByText("三个方向，路程都在两小时内。")).toBeAttached({ timeout: 6000 })
      const gap = await log.evaluate((el) => {
        const mine = el.querySelectorAll<HTMLElement>("[data-mine]")
        return mine[mine.length - 1].getBoundingClientRect().top - el.getBoundingClientRect().top
      })
      // under the page's top, not at the end
      expect(gap).toBeGreaterThan(40)
      expect(gap).toBeLessThan(110)
      const field = phone.getByRole("textbox", { name: "给助手发消息" })
      await field.fill("下雨怎么办？")
      await press(phone, "发送")
      await expect(phone.getByText("正在回复…")).toBeAttached()
      // the keyboard is still up, over the lower half
      await log.hover({ position: { x: 100, y: 150 } })
      await page.mouse.wheel(0, -3000)
      await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBe(0)
      await expect(phone.getByText(/周六下午有一阵小雨/)).toBeAttached({ timeout: 6000 })
      expect(await log.evaluate((el) => el.scrollTop)).toBe(0)
    })

    test("two ways out of a sheet: gone for good, or a look and back", async ({ page }) => {
      const phone = await at(page, "app-navigation", os, "抽屉里有两个去处：看一眼的卡片，和去了不回来的按钮")
      await press(phone, /长沙滩.*看一眼/)
      await expect(phone.getByText("沙滩朝西", { exact: false })).toBeVisible()
      await press(phone, "关闭")
      await expect(phone.getByRole("dialog").getByRole("button", { name: "去收拾东西" })).toBeVisible()
      await page.waitForTimeout(280)
      await press(phone, "去收拾东西")
      await expect(phone.getByRole("dialog")).toHaveCount(0)
      await expect(phone.getByText("要带的东西")).toBeVisible()
      await press(phone, "返回")
      await expect(phone.getByRole("tab", { name: "行程" })).toBeVisible()
    })

    test("from the keyboard: one stop, Enter goes in, Esc comes out a layer at a time", async ({ page }) => {
      const phone = await overview(page, os)
      await page.mouse.move(2, 2)
      await phone.focus()
      // nobody is in it: the next stop is outside
      await page.keyboard.press("Tab")
      expect(await phone.evaluate((el) => el.contains(document.activeElement))).toBe(false)
      await phone.focus()
      await page.keyboard.press("Enter")
      await phone.getByRole("button", { name: /^海边两天/ }).focus()
      await page.keyboard.press("Enter")
      await expect(phone.getByText("南边的长沙滩")).toBeVisible()
      await phone.getByRole("button", { name: "更多" }).last().focus()
      await page.keyboard.press("Enter")
      await expect(phone.getByRole("menu")).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(phone.getByRole("menu")).toHaveCount(0)
      await expect(phone.getByRole("button", { name: "更多" }).last()).toBeFocused()
      await page.keyboard.press("Escape")
      await expect(phone.getByText("南边的长沙滩")).toHaveCount(0)
      await page.keyboard.press("Escape")
      await expect(phone).toBeFocused()
    })

    test("axe inside a phone in use", async ({ page }) => {
      const phone = await overview(page, os)
      const check = async (what: string) => {
        await page.waitForTimeout(350)
        const results = await new AxeBuilder({ page }).include("[data-live=in]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
        const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${what} · ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 140)).join(" | ")}`)
        expect(serious, serious.join("\n")).toEqual([])
      }
      await press(phone, "设置", "tab")
      await check("settings")
      await press(phone, /^消息/, "tab")
      await check("messages")
      await press(phone, "行程", "tab")
      await check("trips")
      await press(phone, /^海边两天/)
      await check("trip")
      await press(phone, "问助手，关于海边两天")
      await phone.getByRole("textbox").click()
      await check("chat, writing")
    })
  })

test("iPhone: swiping right goes back from anywhere, and can be thought better of", async ({ page }) => {
  const phone = await overview(page, "ios")
  await press(phone, /^海边两天/)
  const place = phone.getByText("南边的长沙滩")
  await expect(place).toBeVisible()
  await page.waitForTimeout(280)
  await swipe(page, phone, [0.4, 0.75], [0.55, 0.76])
  await page.waitForTimeout(300)
  await expect(place).toBeVisible()
  // follows the finger
  const x = (await place.boundingBox())!.x
  await swipe(page, phone, [0.3, 0.75], [0.7, 0.76], { release: false })
  expect((await place.boundingBox())!.x).toBeGreaterThan(x + 80)
  await page.mouse.up()
  await expect(place).toHaveCount(0)
})

test("Android: back comes from the edges, one layer at a time", async ({ page }) => {
  const phone = await overview(page, "android")
  await press(phone, /^海边两天/)
  const place = phone.getByText("南边的长沙滩")
  await expect(place).toBeVisible()
  await page.waitForTimeout(280)
  // from the middle it is nothing
  await swipe(page, phone, [0.4, 0.75], [0.9, 0.76])
  await page.waitForTimeout(300)
  await expect(place).toBeVisible()
  await press(phone, "问助手，关于海边两天")
  const field = phone.getByRole("textbox")
  await field.click()
  await expect(field).toBeFocused()
  await swipe(page, phone, [0.01, 0.3], [0.5, 0.3])
  await expect(field).not.toBeFocused()
  await expect(phone.getByRole("dialog")).toBeVisible()
  await page.waitForTimeout(300)
  await swipe(page, phone, [0.99, 0.3], [0.5, 0.3])
  await expect(phone.getByRole("dialog")).toHaveCount(0)
  await expect(place).toBeVisible()
  await page.waitForTimeout(300)
  await swipe(page, phone, [0.01, 0.5], [0.5, 0.5])
  await expect(place).toHaveCount(0)
})

test("a phone nobody has pressed lets the page scroll past it", async ({ page }) => {
  await open(page, "app")
  const phone = phoneBy(page, "iPhone 上的演示 App")
  await page.mouse.move(500, 500)
  const before = (await phone.boundingBox())!.y
  await page.mouse.wheel(0, 300)
  await expect.poll(async () => (await phone.boundingBox())!.y).toBeLessThan(before - 100)
})

for (const os of ["ios", "android"] as const)
  test(`${os}: the drawer stays where the swipe left it`, async ({ page }) => {
    const phone = await at(page, "app-navigation", os, "左边的抽屉滑开")
    /** How far the conversation stands aside, in shares of the phone. */
    const aside = async () => {
      const [p, c] = [(await phone.boundingBox())!, (await phone.getByText("今天 09:20").locator("visible=true").last().boundingBox())!]
      return (c.x + c.width / 2 - p.x) / p.width - 0.5
    }
    const settled = () => page.waitForTimeout(600)
    const opened = async () => {
      await settled()
      expect(await aside()).toBeCloseTo(0.8, 1)
      await expect(phone.getByRole("button", { name: "收起" })).toBeVisible()
    }
    const shut = async () => {
      await settled()
      expect(await aside()).toBeCloseTo(0, 1)
      await expect(phone.getByRole("button", { name: "收起" })).toHaveCount(0)
    }
    await opened()
    // begun, and thought better of
    await swipe(page, phone, [0.9, 0.5], [0.8, 0.5])
    await opened()
    await swipe(page, phone, [0.9, 0.5], [0.3, 0.5])
    await shut()
    await swipe(page, phone, [0.3, 0.6], [0.4, 0.6])
    await shut()
    await swipe(page, phone, [0.3, 0.6], [0.8, 0.6])
    await opened()
    // pressed shut, and opened again by a flick
    await phone.getByRole("button", { name: "收起" }).click({ position: { x: 20, y: 200 }, delay: 90 })
    await shut()
    await swipe(page, phone, [0.3, 0.6], [0.5, 0.6], { slow: false })
    await opened()
  })

test("a press counts even when the mouse was already there", async ({ page }) => {
  const phone = await overview(page, "android")
  const b = (await phone.getByRole("button", { name: "问助手" }).boundingBox())!
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  // in, then out again by Esc; the mouse never moves
  await phone.focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Escape")
  await expect(phone).toBeFocused()
  await page.mouse.down()
  await page.waitForTimeout(90)
  await page.mouse.up()
  await expect(phone.getByRole("dialog")).toBeVisible()
})

test.describe("a laptop with a touch screen", () => {
  test.use({ hasTouch: true })
  test("the first tap does what it is on", async ({ page }) => {
    await open(page, "app")
    const phone = phoneBy(page, "安卓上的演示 App")
    await phone.scrollIntoViewIfNeeded()
    const b = (await phone.locator("button[aria-label='问助手']").boundingBox())!
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
    await expect(phone.getByRole("dialog")).toBeVisible()
    await expect(phone.getByRole("dialog")).toHaveCount(1)
  })
})

test.describe("with a finger", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  /** A finger's drag, through the browser's own touch input. */
  async function drag(page: Page, from: [number, number], to: [number, number]) {
    const cdp = await page.context().newCDPSession(page)
    const send = (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] })
    await send("touchStart", ...from)
    for (let i = 1; i <= 8; i++) {
      await send("touchMove", from[0] + ((to[0] - from[0]) * i) / 8, from[1] + ((to[1] - from[1]) * i) / 8)
      await page.waitForTimeout(16)
    }
    await send("touchEnd", ...to)
  }

  test("the first tap counts, swipes work, and the phone fits", async ({ page }) => {
    await open(page, "app")
    const phone = phoneBy(page, "iPhone 上的演示 App")
    await phone.evaluate((el) => el.scrollIntoView({ block: "center" }))
    const b = (await phone.boundingBox())!
    expect(b.x).toBeGreaterThanOrEqual(0)
    expect(b.x + b.width).toBeLessThanOrEqual(390)
    await phone.getByRole("button", { name: /^海边两天/ }).tap()
    const place = phone.getByText("南边的长沙滩")
    await expect(place).toBeVisible()
    await page.waitForTimeout(300)
    await drag(page, [b.x + b.width * 0.3, b.y + b.height * 0.78], [b.x + b.width * 0.85, b.y + b.height * 0.79])
    await expect(place).toHaveCount(0)
    const row = phone.getByRole("button", { name: /^山里露营/ })
    const r = (await row.boundingBox())!
    await drag(page, [r.x + r.width * 0.8, r.y + r.height / 2], [r.x + r.width * 0.3, r.y + r.height / 2])
    await expect(phone.getByRole("button", { name: "归档", exact: true })).toBeVisible()
  })

  test("a thumb going up the page is not caught by a phone nobody has pressed", async ({ page }) => {
    await open(page, "app")
    const phone = phoneBy(page, "iPhone 上的演示 App")
    await phone.evaluate((el) => el.scrollIntoView({ block: "center" }))
    const b = (await phone.boundingBox())!
    await drag(page, [b.x + b.width / 2, b.y + b.height * 0.6], [b.x + b.width / 2, b.y + b.height * 0.25])
    await expect.poll(async () => (await phone.boundingBox())!.y).toBeLessThan(b.y - 60)
  })
})
