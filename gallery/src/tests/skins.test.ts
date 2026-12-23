/**
 * Shape tokens and the shipped skins. The contrast guard covers every skin's colours; this covers
 * the rest: at the defaults the kit draws what it always drew, and a skin only assigns values,
 * to names the theme already has.
 */
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { parseBlocks, presetNames } from "@/registry/jim/guards/contrast-lib"

const dir = path.join(import.meta.dirname, "../registry/jim")
const theme = fs.readFileSync(path.join(dir, "theme/jim-theme.css"), "utf8")
const themeBlocks = parseBlocks(theme)
const root = themeBlocks.filter((b) => b.selector === ":root" && !b.media).reduce<Record<string, string>>((a, b) => ({ ...a, ...b.decls }), {})
const darkRoot = themeBlocks.filter((b) => b.selector === ".dark" && !b.media).reduce<Record<string, string>>((a, b) => ({ ...a, ...b.decls }), {})
const skins = fs.readdirSync(path.join(dir, "theme/skins")).map((f) => ({ name: f.replace(".css", ""), css: fs.readFileSync(path.join(dir, "theme/skins", f), "utf8") }))

describe("shape tokens", () => {
  it("default to the flat, hairline kit", () => {
    expect(root).toMatchObject({
      "--line-width": "1px",
      "--shadow-control": "0 0 #0000",
      "--shadow-card": "0 0 #0000",
      "--weight-label": "500",
      "--weight-heading": "600",
      "--tracking-heading": "normal",
    })
  })

  it("reach every border and both weights through Tailwind's own names", () => {
    expect(theme).toContain("--default-border-width: var(--line-width)")
    expect(theme).toContain("--font-weight-medium: var(--weight-label)")
    expect(theme).toContain("--font-weight-semibold: var(--weight-heading)")
  })

  // a component that writes its own 1px line wouldn't follow a skin's --line-width
  it("no component draws a line of its own width", () => {
    const ui = path.join(dir, "ui")
    const hits = fs.readdirSync(ui).flatMap((f) =>
      [...fs.readFileSync(path.join(ui, f), "utf8").matchAll(/(?<![\w-])border(?:-[trblxy])?-\[\d+px\]/g)].map((m) => `${f}: ${m[0]}`),
    )
    expect(hits).toEqual([])
  })

  it("components take their icons from lib/icons.ts, so a project can swap the set in one file", () => {
    const ui = path.join(dir, "ui")
    expect(fs.readdirSync(ui).filter((f) => /from "lucide-react"/.test(fs.readFileSync(path.join(ui, f), "utf8")))).toEqual([])
  })
})

describe.each(skins)("skin $name", ({ name, css }) => {
  const blocks = parseBlocks(css)
  const light = blocks.find((b) => b.selector === `[data-theme="${name}"]`)
  const dark = blocks.find((b) => b.selector.includes(`.dark[data-theme="${name}"]`))

  it("is one light and one dark block under its own name", () => {
    expect(presetNames(blocks, "theme")).toEqual([name])
    expect(blocks).toHaveLength(2)
    expect(light && dark).toBeTruthy()
  })

  it("only assigns names the theme has", () => {
    // Tailwind reads a size's line height from --text-x--line-height
    const known = new Set([...theme.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))
    expect(blocks.flatMap((b) => Object.keys(b.decls)).filter((k) => !known.has(k))).toEqual([])
  })

  it("writes dark for everything it changes that the theme draws differently in dark", () => {
    const missing = Object.keys(light!.decls).filter((k) => (k in darkRoot || /shadow/.test(k)) && !(k in dark!.decls))
    expect(missing).toEqual([])
  })
})
