#!/usr/bin/env node
/**
 * The pictures in references/mobile/*.md, taken from the gallery's mobile pages as they are before
 * anybody touches them: every `[data-shot]` there becomes references/mobile/images/<shot>.webp
 * (iPhone, light), `-dark` for the ones in DARK and `-android` for the ones in ANDROID. Run it
 * after changing those pages:
 *
 *   pnpm dev --port 5191   (in another terminal)
 *   node scripts/phone-shots.mjs [http://localhost:5191] [shot…]
 *
 * system-*.webp are simulator screenshots, not made here.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"

const PAGES = ["app", "app-chat", "app-navigation", "app-surface"]
const DARK = new Set(["overview", "nav-menu-system", "chat-waiting", "chat-images", "chat-composer", "nav-sheet", "nav-menu", "ui-edges", "ui-list"])
const ANDROID = new Set(["chat-layout", "chat-composer", "chat-summon", "chat-history", "nav-home", "nav-sheet", "nav-menu", "nav-gestures", "ui-edges", "ui-list", "ui-messages"])
const out = path.resolve(import.meta.dirname, "../../references/mobile/images")

const args = process.argv.slice(2)
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:5191"
const only = new Set(args.filter((a) => !a.startsWith("http")))
const RUNS = [
  { os: "ios", scheme: "light", tail: "", wanted: () => true },
  { os: "ios", scheme: "dark", tail: "-dark", wanted: (s) => DARK.has(s) },
  { os: "android", scheme: "light", tail: "-android", wanted: (s) => ANDROID.has(s) },
]

const browser = await chromium.launch({ channel: process.platform === "linux" ? undefined : "chrome" })
let total = 0
await Promise.all(
  RUNS.map(async ({ os, scheme, tail, wanted }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: 1.5, colorScheme: scheme })
    for (const route of PAGES) {
      const page = await context.newPage()
      await page.goto(`${base}/?lang=zh#/${route}?os=${os}`)
      await page.locator("h1").first().waitFor()
      // lazy pictures load as they come into view
      await page.evaluate(() => document.querySelectorAll("img").forEach((i) => i.setAttribute("loading", "eager")))
      await page.waitForLoadState("networkidle")
      await page.waitForTimeout(400)
      const cdp = await context.newCDPSession(page)
      for (const el of await page.locator("[data-shot]").all()) {
        const shot = await el.getAttribute("data-shot")
        if ((only.size && !only.has(shot)) || !wanted(shot)) continue
        await el.evaluate((node) => node.scrollIntoView({ block: "center" }))
        // as wide as the phones in it, not as the page; without the room kept for their buttons
        const clip = await el.evaluate((node) => {
          const pad = 20
          const card = node.closest("section > div").getBoundingClientRect()
          const boxes = [...node.querySelectorAll("figure")].flatMap((f) => [...f.children].filter((c) => getComputedStyle(c).visibility !== "hidden").map((c) => c.getBoundingClientRect()))
          const x = Math.max(Math.min(...boxes.map((b) => b.left)) - pad, card.left + 1)
          const y = Math.max(Math.min(...boxes.map((b) => b.top)) - pad, card.top + 1)
          const right = Math.min(Math.max(...boxes.map((b) => b.right)) + pad, card.right - 1)
          const bottom = Math.min(Math.max(...boxes.map((b) => b.bottom)) + pad, card.bottom - 1)
          return { x, y, width: right - x, height: bottom - y }
        })
        // the platform switch stays at the top as the page scrolls
        await page.evaluate(() => document.querySelectorAll(".sticky").forEach((s) => (s.style.visibility = "hidden")))
        const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { ...clip, scale: 1 } })
        const file = path.join(out, `${shot}${tail}.webp`)
        fs.writeFileSync(file, Buffer.from(data, "base64"))
        total += fs.statSync(file).size
        console.log(`${path.basename(file)}  ${Math.round(clip.width)}×${Math.round(clip.height)}  ${Math.round(fs.statSync(file).size / 1024)} KB`)
      }
      await page.close()
    }
    await context.close()
  }),
)

/* Two ways out of a sheet take steps to show: the phone is pressed, and what it does is laid out in a row. */
if (!only.size || only.has("nav-from-sheet")) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1.5, colorScheme: "light" })
  const page = await context.newPage()
  const phone = page.getByRole("group", { name: "抽屉里有两个去处" })
  const start = async () => {
    await page.goto("about:blank")
    await page.goto(`${base}/?lang=zh#/app-navigation?os=ios`)
    await phone.evaluate((el) => el.scrollIntoView({ block: "center" }))
    await page.mouse.move(2, 2)
  }
  const take = async () => {
    await page.waitForTimeout(700)
    return `data:image/png;base64,${(await phone.screenshot({ omitBackground: true })).toString("base64")}`
  }
  const press = async (name) => {
    // the mouse over it wakes it
    await phone.hover()
    await phone.getByRole("button", { name }).last().click({ timeout: 5000 })
  }
  await start()
  const opened = await take()
  await press("去收拾东西")
  const gone = await take()
  await press("返回")
  const home = await take()
  await start()
  await press(/长沙滩.*看一眼/)
  const covered = await take()
  await press("关闭")
  const kept = await take()
  const rows = [
    [[opened, "去了不回来：点「去收拾东西」"], [gone, "抽屉先收起，再推开这一页"], [home, "返回是原来那一页"]],
    [[opened, "看一眼：点那张卡"], [covered, "全屏盖在抽屉上"], [kept, "关掉，还在抽屉里原处"]],
  ]
  const sheet = await context.newPage()
  await sheet.setContent(`<style>body{margin:0;font:13px/20px -apple-system,"PingFang SC",sans-serif;color:#5c5c5c;background:#fff}main{display:inline-grid;gap:28px;padding:20px}div{display:flex;gap:14px;align-items:center}figure{margin:0;text-align:center}img{display:block;width:210px;margin-bottom:10px}i{font-style:normal;font-size:20px}</style><main>${rows.map((r) => `<div>${r.map(([src, text]) => `<figure><img src="${src}">${text}</figure>`).join("<i>→</i>")}</div>`).join("")}</main>`)
  await sheet.waitForLoadState("load")
  const box = await sheet.locator("main").boundingBox()
  const { data } = await (await context.newCDPSession(sheet)).send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { ...box, scale: 1 } })
  const file = path.join(out, "nav-from-sheet.webp")
  fs.writeFileSync(file, Buffer.from(data, "base64"))
  total += fs.statSync(file).size
  console.log(`nav-from-sheet.webp  ${Math.round(box.width)}×${Math.round(box.height)}  ${Math.round(fs.statSync(file).size / 1024)} KB`)
  await context.close()
}
await browser.close()
console.log(`total ${Math.round(total / 1024)} KB`)
