import * as React from "react"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { useScrolledDown } from "@/registry/jim/hooks/use-scrolled-down"
import { TocAside, TocBar, TocButton, useActiveHeading, type TocItem } from "@/registry/jim/ui/toc"
import { t } from "../i18n"

const NAV = () => [
  { key: "writing", label: t("文章", "Writing") },
  { key: "work", label: t("作品", "Work") },
  { key: "about", label: t("关于", "About") },
]

type Part = { id: string; level: 2 | 3; title: string; body: React.ReactNode }

const PARTS = (): Part[] => [
  {
    id: "light",
    level: 2,
    title: t("先看光，再看水", "Light first, then water"),
    body: (
      <>
        <p>
          {t(
            "室内养不好香草，十有八九是光不够。人眼会自动适应昏暗，窗台往里两米，光已经只剩窗边的十分之一，看上去却还挺亮。",
            "When herbs fail indoors, light is almost always why. Eyes adjust to the dark: two metres in from the window only a tenth of the light is left, and the room still looks bright.",
          )}
        </p>
        <p>
          {t("判断的办法很土，但准：", "The test is crude, and it works: ")}
          <strong>{t("中午把手伸到叶子上方，影子有清楚的边，光就够。", "hold a hand over the leaves at noon; if the shadow has a clear edge, there is enough.")}</strong>
          {t("影子发虚，就往窗边挪，或者补一盏灯。", " If it is a blur, move the pot closer or add a lamp.")}
        </p>
      </>
    ),
  },
  {
    id: "lamp",
    level: 3,
    title: t("补光灯怎么挂", "Hanging a lamp"),
    body: (
      <>
        <ul>
          <li>{t("离叶尖 20 到 30 厘米，叶子长高了就跟着往上提。", "Keep it 20 to 30 cm above the tips, and raise it as they grow.")}</li>
          <li>{t("一天 12 到 14 小时，用定时插座，不靠记性。", "Twelve to fourteen hours a day, on a timer rather than on memory.")}</li>
          <li>{t("叶子发白卷边，是太近了；茎细长、往一边倒，是太远了。", "Pale, curling leaves mean too close; long thin stems that lean mean too far.")}</li>
        </ul>
      </>
    ),
  },
  {
    id: "water",
    level: 2,
    title: t("浇水看土，不看日历", "Water by the soil, not the calendar"),
    body: (
      <>
        <p>
          {t("把手指插进土里两节，", "Push a finger two joints into the soil: ")}
          <a href="#light" onClick={(e) => e.preventDefault()}>
            {t("干了再浇", "water when it is dry")}
          </a>
          {t("，一次浇透，盆底有水流出来为止。「每周两次」这种说法，换个季节、换个盆就不对了。", ", and then water it through, until it runs out at the bottom. “Twice a week” is wrong as soon as the season or the pot changes.")}
        </p>
        <blockquote>
          {t("浇死的比旱死的多。拿不准，就再等一天。", "More are drowned than dried out. When in doubt, wait a day.")}
        </blockquote>
        <div className="table-wrap" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>{t("香草", "Herb")}</th>
                <th>{t("土面", "Soil surface")}</th>
                <th>{t("最容易犯的错", "The usual mistake")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{t("罗勒", "Basil")}</td>
                <td>{t("微潮", "Just moist")}</td>
                <td>{t("晚上浇，叶子一夜没干", "Watered at night, leaves wet till morning")}</td>
              </tr>
              <tr>
                <td>{t("薄荷", "Mint")}</td>
                <td>{t("一直潮", "Always moist")}</td>
                <td>{t("和别的香草种一盆", "Sharing a pot with other herbs")}</td>
              </tr>
              <tr>
                <td>{t("迷迭香", "Rosemary")}</td>
                <td>{t("干透再浇", "Dry before the next watering")}</td>
                <td>{t("盆底没有孔", "A pot with no hole")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "cut",
    level: 2,
    title: t("越剪越多", "Cut more, get more"),
    body: (
      <>
        <p>
          {t(
            "罗勒长到六片叶子，就从第二对叶子上方剪掉顶芽。剪口下面会冒出两个新枝，一株变两头，再剪一次变四头。舍不得剪，它就开花，叶子跟着变苦。",
            "When basil has six leaves, cut the tip just above the second pair. Two shoots grow below the cut; cut those and there are four. Leave it alone and it flowers, and the leaves turn bitter.",
          )}
        </p>
        <ol>
          <li>{t("找到一对叶子，剪它上方半厘米。", "Find a pair of leaves and cut half a centimetre above it.")}</li>
          <li>{t("一次最多剪掉三分之一。", "Never take more than a third at once.")}</li>
          <li>{t("剪下来的插进水里，一周就生根。", "Stand the cuttings in water; they root in a week.")}</li>
        </ol>
      </>
    ),
  },
  {
    id: "winter",
    level: 2,
    title: t("过冬", "Winter"),
    body: (
      <p>
        {t(
          "天冷以后长得慢，不是病。水减半，肥停掉，夜里别贴着玻璃。到了三月，换一次土，它会自己醒过来。",
          "Growth slows in the cold; that is not an illness. Halve the water, stop the feed, and keep it off the glass at night. In March, change the soil and it wakes up by itself.",
        )}
      </p>
    ),
  },
]

/** What the frame on Layouts shows: a page of a content site, at whatever width its window has. */
export function ArticleFrame() {
  const title = t("窗台上的香草", "Herbs on a windowsill")
  const parts = React.useMemo(PARTS, [])
  const items = React.useMemo<TocItem[]>(() => parts.map(({ id, title: text, level }) => ({ id, text, level })), [parts])
  const active = useActiveHeading(items)
  const reading = useScrolledDown()
  const top = (e: React.MouseEvent) => e.preventDefault()

  return (
    <div className="[--shell-top:56px]">
      <header
        inert={reading}
        className={cn(
          "fixed inset-x-0 top-0 z-(--z-sticky) border-b bg-background transition-transform duration-(--duration-slow) ease-out lg:translate-y-0",
          reading && "-translate-y-full",
        )}
      >
        <nav aria-label={t("主导航", "Main navigation")} className="mx-auto flex h-(--shell-top) max-w-[1080px] items-center justify-between px-(--space-page) max-sm:px-4">
          <a href="?" onClick={top} className="text-heading font-semibold">
            {t("苗圃", "Seedbed")}
          </a>
          <div className="-mr-2 flex">
            {NAV().map((n) => (
              <a
                key={n.key}
                href="?"
                onClick={top}
                aria-current={n.key === "writing" ? "page" : undefined}
                className={cn(
                  "flex h-(--control-md) items-center px-2 text-body transition-colors",
                  n.key === "writing" ? "font-medium" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      </header>
      <div className="lg:hidden">
        <TocBar title={title} shown={reading} items={items} active={active} />
      </div>

      {/* text and contents are one centred group: 720 + 224 */}
      <div className="mx-auto flex w-fit max-w-full pt-(--shell-top)">
        <main className="w-[720px] min-w-0 max-w-full px-(--space-page) pb-16 pt-10 max-sm:px-4">
          <a href="?" onClick={top} className="-ml-1 inline-flex h-(--control-md) items-center gap-1 text-small text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" />
            {t("全部文章", "All articles")}
          </a>
          <h1 className="mt-3 text-title-lg font-semibold sm:text-display">{title}</h1>
          <div className="mb-8 mt-2 flex min-h-(--control-sm) items-center justify-between">
            <time dateTime="2026-04-18" className="tabular text-small text-muted-foreground">
              {t("2026年4月18日", "Apr 18, 2026")}
            </time>
            <TocButton items={items} active={active} className="-mr-2.5 lg:hidden" />
          </div>
          <article className="article">
            <p>
              {t(
                "窗台上能活下来的香草其实很多，前提是搞清楚它缺的是什么。这篇按缺得最多的顺序写：光、水、剪刀，最后是冬天。",
                "Plenty of herbs will live on a windowsill, once you know what they are short of. This goes in the order they usually run short: light, water, scissors, and then winter.",
              )}
            </p>
            {parts.map(({ id, level, title: text, body }) => {
              const Heading = `h${level}` as "h2" | "h3"
              return (
                <React.Fragment key={id}>
                  <Heading id={id}>{text}</Heading>
                  {body}
                </React.Fragment>
              )
            })}
          </article>
        </main>
        <TocAside items={items} active={active} className="hidden pt-10 lg:block" />
      </div>
    </div>
  )
}
