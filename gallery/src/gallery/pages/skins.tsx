import * as React from "react"
import { Page } from "@/registry/jim/ui/page"
import { Segmented } from "@/registry/jim/ui/segmented"
import { Stat } from "@/registry/jim/ui/stat"
import { CopyButton } from "@/registry/jim/ui/copy-button"
import { composeScope, parseBlocks } from "@/registry/jim/guards/contrast-lib"
import themeCss from "@/registry/jim/theme/jim-theme.css?raw"
import { DocPage, Example, Rules } from "../doc"
import { t } from "../i18n"
import { StudioPreview } from "../studio/preview"

const skinCss = import.meta.glob<string>("/src/registry/jim/theme/skins/*.css", { query: "?raw", import: "default", eager: true })
const BLOCKS = [themeCss, ...Object.values(skinCss)].flatMap((css) => parseBlocks(css))

type Skin = { id: string; label: string; use: string; dark?: boolean; density?: "compact" | "large"; spacing?: "compact" | "relaxed" }

/** The shipped skins, with the attributes each is drawn for. `dark`: opens in dark. */
const SKINS: Skin[] = [
  { id: "", label: t("默认", "Default"), use: t("黑白灰，细线，没有阴影。", "Black, white and grey, hairlines, no shadows.") },
  { id: "press", label: t("纸刊", "Press"), use: t("暖纸色，衬线标题，直角。读得久的地方：文档、杂志、博客后台。", "Warm paper, serif titles, square corners. For reading: docs, a magazine, a blog's admin."), spacing: "relaxed" },
  { id: "console", label: t("控制台", "Console"), use: t("深色冷底，等宽标题，行距紧。整天开着的工具：监控、日志。", "Cool and dark, monospaced titles, tight rows. For tools open all day: monitoring, logs."), dark: true, density: "compact", spacing: "compact" },
  { id: "candy", label: t("软糖", "Candy"), use: t("淡紫底，大圆角，软阴影。轻松的日常产品：打卡、学习、社区。", "Lavender, big corners, soft shadows. For everyday products: habits, learning, communities.") },
  { id: "outline", label: t("粗描边", "Outline"), use: t("两像素黑线，硬阴影。要有脾气的产品：活动、小工作室。", "Two-pixel ink lines, hard shadows. For a product with a voice: an event, a small studio.") },
  { id: "legible", label: t("高可读", "Legible"), use: t("字大一档，线粗一档，控件边看得清。公共服务、年长的用户。", "Type and lines a step up, control edges you can see. For public services and older readers."), density: "large" },
]

const byId = (id: string) => SKINS.find((s) => s.id === id) ?? SKINS[0]

/** The attributes on <html>, as a project writes them. */
const htmlTag = (s: Skin) =>
  `<html${s.dark ? ' class="dark"' : ""}${s.id ? ` data-theme="${s.id}"` : ""}${s.density ? ` data-density="${s.density}"` : ""}${s.spacing ? ` data-spacing="${s.spacing}"` : ""}>`

const setup = (s: Skin) => `npx shadcn add @jim/skin-${s.id}\n\n/* index.css, after jim-theme.css */\n@import "./styles/skins/${s.id}.css";\n\n${htmlTag(s)}`

/** Dress this window in one skin and nothing else. Runs before the first render, from main.tsx. */
export function dressForSkin(id: string, dark: boolean) {
  const skin = byId(id)
  const root = document.documentElement
  document.getElementById("jim-studio")?.remove()
  root.classList.toggle("dark", dark)
  const set = (name: string, value?: string) => (value ? root.setAttribute(name, value) : root.removeAttribute(name))
  set("data-theme", skin.id)
  set("data-density", skin.density)
  set("data-spacing", skin.spacing)
}

/** What a skin is judged on: numbers, then the studio's one-of-everything screen. */
export function SkinFrame() {
  return (
    <Page width="full">
      <h1 className="mb-4 text-title-lg font-semibold">{t("本周概览", "This week")}</h1>
      <div className="mb-4 grid gap-(--space-card) sm:grid-cols-3">
        <Stat label={t("进行中的项目", "Active projects")} value="24" />
        <Stat label={t("待审核", "In review")} value="7" />
        <Stat label={t("本月支出", "Spent this month")} value="¥86,500" />
      </div>
      <StudioPreview />
    </Page>
  )
}

/** The values a skin moves besides colour, read from its file. Same names, same components. */
const ROWS: [label: string, token: string][] = [
  [t("圆角", "Radius"), "--radius"],
  [t("线宽", "Line width"), "--line-width"],
  [t("按钮阴影", "Button shadow"), "--shadow-control"],
  [t("标题字重", "Title weight"), "--weight-heading"],
  [t("正文字号", "Body size"), "--text-body"],
  [t("强调色", "Accent"), "--primary"],
]

function valueOf(skin: Skin, token: string) {
  const decls = composeScope(BLOCKS, { theme: skin.id || undefined, dark: skin.dark })
  let v = decls[token] ?? ""
  while (/^var\((--[\w-]+)\)$/.test(v)) v = decls[v.slice(4, -1)] ?? ""
  if (token !== "--shadow-control") return v
  // offsets and blur are the shape; the colour is in the picture
  const parts = v.split(" ")
  const lengths = parts.slice(0, parts.findIndex((part) => !/^-?\d+(px)?$/.test(part)))
  return lengths.some((n) => parseFloat(n)) ? lengths.join(" ") : t("无", "none")
}

export function SkinsPage() {
  const [id, setId] = React.useState("press")
  const skin = byId(id)
  const [dark, setDark] = React.useState(false)
  const pick = (next: string) => {
    setId(next === "default" ? "" : next)
    setDark(!!byId(next).dark)
  }
  return (
    <DocPage
      title={t("主题案例", "Skins")}
      lead={t("同一套组件，换一个 CSS 文件。", "The same components, one CSS file apart.")}
      source="src/registry/jim/theme/skins/"
      info={t(
        "皮肤只给已有的语义名赋值，不写组件选择器，所以组件升级不会弄坏它。每套都过同一个对比度守卫：浅色、深色、增强对比度，叠上任何一个强调色预设也过。产品里仍然只有一套皮肤，不给用户选。",
        "A skin only assigns values to names the kit already has and never targets a component, so upgrading the kit can't break it. Each passes the same contrast guard: light, dark and more contrast, with any accent preset on top. A product still ships one skin; its users don't pick.",
      )}
    >
      <section aria-label={t("预览", "Preview")}>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Segmented
            aria-label={t("主题", "Skin")}
            className="max-w-full overflow-x-auto"
            value={id || "default"}
            onValueChange={pick}
            options={SKINS.map((s) => ({ value: s.id || "default", label: s.label }))}
          />
          <Segmented
            aria-label={t("外观", "Appearance")}
            value={dark ? "dark" : "light"}
            onValueChange={(v) => setDark(v === "dark")}
            options={[
              { value: "light", label: t("浅色", "Light") },
              { value: "dark", label: t("深色", "Dark") },
            ]}
          />
        </div>
        <p className="mb-3 text-body text-muted-foreground">{skin.use}</p>
        <iframe
          key={`${id}-${dark}`}
          title={t(`「${skin.label}」主题的示例页面`, `A sample page in the ${skin.label} skin`)}
          src={`?frame=skin&skin=${id}${dark ? "&dark=1" : ""}`}
          className="h-[720px] w-full rounded-lg border"
        />
      </section>

      {skin.id && (
        <Example
          title={t("装上它", "Use it")}
          note={t("当起点用：装进来就是你的文件，改值不改名字。", "A starting point: once installed the file is yours. Change values, not names.")}
          canvas="none"
        >
          <div className="relative rounded-lg border bg-sunken">
            <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-small">{setup(skin)}</pre>
            <CopyButton value={setup(skin)} className="absolute right-2 top-2" />
          </div>
        </Example>
      )}

      <Example title={t("各自改了什么", "What each one changes")} canvas="none">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t("各主题的取值", "Values per skin")}>
          <table className="w-full min-w-[640px] text-small">
            <thead>
              <tr className="h-(--row-head-h) border-b text-left text-muted-foreground">
                <th className="pr-4 font-medium">{t("主题", "Skin")}</th>
                {ROWS.map(([label]) => (
                  <th key={label} className="pr-4 font-medium">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SKINS.map((s) => (
                <tr key={s.id} className="h-(--row-h) border-b">
                  <th scope="row" className="pr-4 text-left font-medium">{s.label}</th>
                  {ROWS.map(([label, token]) => {
                    const v = valueOf(s, token)
                    return (
                      <td key={label} className="tabular whitespace-nowrap pr-4 text-muted-foreground">
                        {token === "--primary" && <span aria-hidden className="mr-1.5 inline-block size-3 rounded-full border align-[-1px]" style={{ background: v }} />}
                        {v}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Example>

      <Example title={t("什么不许变", "What stays")} canvas="none">
        <Rules
          dos={[
            t("能换：颜色、字体、字号、圆角、线宽、阴影、字重、密度、留白", "Free to change: colour, type, radius, line width, shadows, weights, density, spacing"),
            t("浅色和深色都写；深色没写的颜色会漏成浅色的值", "Write light and dark: a colour missing from dark keeps the light value"),
          ]}
          donts={[
            t("对比度门槛、12px 最小字号、触屏 44px 点击区", "The contrast floors, the 12px type floor, 44px touch targets"),
            t("红色是危险、绿色是成功；键盘和焦点的行为", "Red means danger and green means done; keyboard and focus behaviour"),
          ]}
        />
      </Example>
    </DocPage>
  )
}
