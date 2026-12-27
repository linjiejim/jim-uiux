#!/usr/bin/env node
/**
 * The pictures in references/ios/*.md, taken from the gallery's iOS pages: every `[data-shot]`
 * there becomes references/ios/images/<shot>.webp (Chinese, light), and the ones in DARK also
 * <shot>-dark.webp. Run it after changing those pages:
 *
 *   pnpm dev --port 5191   (in another terminal)
 *   node scripts/ios-shots.mjs [http://localhost:5191] [shot…]
 *
 * system-*.webp are simulator screenshots, not made here.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"

const PAGES = ["ios-chat", "ios-navigation", "ios-surface"]
const DARK = new Set(["chat-waiting", "chat-images", "chat-composer", "nav-sheet", "nav-menu", "ui-edges", "ui-list"])
const out = path.resolve(import.meta.dirname, "../../references/ios/images")

const args = process.argv.slice(2)
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:5191"
const only = new Set(args.filter((a) => !a.startsWith("http")))

const browser = await chromium.launch({ channel: process.platform === "linux" ? undefined : "chrome" })
let total = 0
for (const scheme of ["light", "dark"]) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1400 }, deviceScaleFactor: 1.5, colorScheme: scheme })
  await Promise.all(
    PAGES.map(async (route) => {
      const page = await context.newPage()
      await page.goto(`${base}/?lang=zh#/${route}`)
      await page.locator("h1").first().waitFor()
      // lazy pictures load as they come into view
      await page.evaluate(() => document.querySelectorAll("img").forEach((i) => i.setAttribute("loading", "eager")))
      await page.waitForLoadState("networkidle")
      const cdp = await context.newCDPSession(page)
      for (const el of await page.locator("[data-shot]").all()) {
        const shot = await el.getAttribute("data-shot")
        if ((only.size && !only.has(shot)) || (scheme === "dark" && !DARK.has(shot))) continue
        await el.evaluate((node) => node.scrollIntoView({ block: "center" }))
        // as wide as the phones in it, not as the page
        const clip = await el.evaluate((node) => {
          const pad = 20
          const card = node.closest("section > div").getBoundingClientRect()
          const boxes = [...node.querySelectorAll("figure")].map((f) => f.getBoundingClientRect())
          const x = Math.max(Math.min(...boxes.map((b) => b.left)) - pad, card.left + 1)
          const y = Math.max(Math.min(...boxes.map((b) => b.top)) - pad, card.top + 1)
          const right = Math.min(Math.max(...boxes.map((b) => b.right)) + pad, card.right - 1)
          const bottom = Math.min(Math.max(...boxes.map((b) => b.bottom)) + pad, card.bottom - 1)
          return { x, y, width: right - x, height: bottom - y }
        })
        const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { ...clip, scale: 1 } })
        const file = path.join(out, `${shot}${scheme === "dark" ? "-dark" : ""}.webp`)
        fs.writeFileSync(file, Buffer.from(data, "base64"))
        total += fs.statSync(file).size
        console.log(`${path.basename(file)}  ${Math.round(clip.width)}×${Math.round(clip.height)}  ${Math.round(fs.statSync(file).size / 1024)} KB`)
      }
      await page.close()
    }),
  )
  await context.close()
}
await browser.close()
console.log(`total ${Math.round(total / 1024)} KB`)
