import * as React from "react"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { t } from "../i18n"
import { useDrag } from "./gestures"
import { type Kept, type PhoneApi, type Place, usePhone } from "./engine"

export type Routes = Record<string, React.ComponentType<Record<string, unknown>>>

/** While a page or a sheet follows the finger, what it does is written straight onto it. */
function follow(el: HTMLElement | null, style: Partial<CSSStyleDeclaration>, settle = false) {
  if (!el) return
  el.classList.toggle("ph-settle", settle)
  Object.assign(el.style, style)
}
const AT_REST = { transform: "", borderRadius: "", opacity: "" }
/** Long enough for ph-settle to finish; under reduced motion there is nothing to wait for. */
const settled = (run: () => void) => window.setTimeout(run, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250)

/** The last value of a list that got shorter, kept until it has animated away. */
function useLeaving<T extends { id: number }>(items: T[], quiet: React.RefObject<boolean>) {
  const [seen, setSeen] = React.useState(items)
  const [leaving, setLeaving] = React.useState<T | null>(null)
  if (items !== seen) {
    setSeen(items)
    if (seen.length > items.length) setLeaving(quiet.current ? null : seen[seen.length - 1])
    else setLeaving(null)
  }
  React.useEffect(() => {
    quiet.current = false
  }, [items, quiet])
  return [leaving, () => setLeaving(null)] as const
}

function Page({ place, routes }: { place: Place; routes: Routes }) {
  const Screen = routes[place.name]
  return <Screen {...place.props} />
}

/**
 * Pages over `children`. Pushed ones go back with a swipe right from anywhere (iOS); ones that
 * cover rise from below and close with their ✕.
 */
export function Stack({ pages, routes, covering, onBack, children }: { pages: Kept[]; routes: Routes; covering?: boolean; onBack: () => void; children?: React.ReactNode }) {
  const phone = usePhone()
  const first = React.useRef(new Set(pages.map((p) => p.id)))
  const quiet = React.useRef(false)
  const [leaving, gone] = useLeaving(pages, quiet)
  const els = React.useRef(new Map<number, HTMLElement>())
  const under = React.useRef<HTMLDivElement>(null)
  const top = pages.at(-1)
  const below = () => (pages.length > 1 ? (els.current.get(pages[pages.length - 2].id) ?? null) : under.current)
  const swipe = useDrag({
    axis: "x",
    dir: 1,
    scale: phone.scale,
    enabled: phone.os === "ios" && !covering && !!top,
    onMove: ({ dx }) => {
      const x = Math.max(0, dx)
      follow(els.current.get(top!.id) ?? null, { transform: `translateX(${x}px)` })
      follow(below(), { transform: `translateX(${-28 + (x / 390) * 28}%)` })
    },
    onEnd: ({ dx }, { thrown, cancelled }) => {
      const go = !cancelled && (dx > 130 || thrown)
      const page = els.current.get(top!.id) ?? null
      const back = below()
      follow(page, { transform: go ? "translateX(100%)" : "translateX(0)" }, true)
      follow(back, { transform: go ? "translateX(0)" : "translateX(-28%)" }, true)
      settled(() => {
        follow(page, go ? { transform: "translateX(100%)" } : AT_REST)
        follow(back, AT_REST)
        if (!go) return
        quiet.current = true
        onBack()
      })
    },
  })
  const [into, out] = covering ? ["ph-rise", "ph-sink"] : ["ph-push", "ph-pop"]
  return (
    <>
      {children && (
        <div ref={under} className="absolute inset-0" inert={!!top}>
          {children}
        </div>
      )}
      {(leaving ? [...pages, leaving] : pages).map((p) => (
        <div
          key={p.id}
          ref={(el) => {
            if (el) els.current.set(p.id, el)
            else els.current.delete(p.id)
          }}
          data-layer={covering ? "cover" : "page"}
          data-top={p === top ? "" : undefined}
          inert={p !== top}
          className={cn("ph-page overflow-clip", p === leaving ? out : !first.current.has(p.id) && into)}
          onAnimationEnd={(e) => p === leaving && e.target === e.currentTarget && gone()}
          {...(p === top ? swipe : {})}
        >
          <Page place={p} routes={routes} />
        </div>
      ))}
    </>
  )
}

const FULL = 0.925

/** A system sheet over the page: pull it down, press outside, or its ✕. iOS 26 keeps a partial one off the edges; Android's stands on the bottom. */
export function SheetHost({ routes }: { routes: Routes }) {
  const phone = usePhone()
  const { os, sheet } = phone
  const list = React.useMemo(() => (sheet ? [sheet] : []), [sheet])
  const first = React.useRef(sheet?.id)
  const quiet = React.useRef(false)
  const [leaving, gone] = useLeaving(list, quiet)
  const shown = sheet ?? leaving
  const box = React.useRef<HTMLDivElement>(null)
  const pull = useDrag({
    axis: "y",
    scale: phone.scale,
    enabled: !!sheet,
    from: (e) => !(e.target as Element).closest("input, textarea"),
    onMove: ({ dy }) => follow(box.current, { transform: `translateY(${dy > 0 ? dy : dy / 6}px)` }),
    onEnd: ({ dy }, { thrown, cancelled }) => {
      if (!cancelled && dy > 0 && (dy > 140 || thrown)) {
        follow(box.current, { transform: "translateY(110%)" }, true)
        return void settled(() => {
          quiet.current = true
          phone.closeSheet()
        })
      }
      if (!cancelled && dy < 0 && sheet?.grows && (dy < -60 || thrown)) phone.growSheet()
      follow(box.current, { transform: "translateY(0)" }, true)
      settled(() => follow(box.current, AT_REST))
    },
  })
  if (!shown) return null
  const at = phone.tall ? FULL : shown.at
  const full = typeof at === "number" && at > 0.9
  const up = phone.writer !== null
  return (
    <div className="absolute inset-0" inert={!sheet || phone.covers.length > 0}>
      <div className={cn("absolute inset-0 bg-scrim", sheet ? shown.id !== first.current && "ph-veil" : "ph-unveil")} onClick={phone.closeSheet} aria-hidden />
      <div
        key={shown.id}
        ref={box}
        role="dialog"
        aria-label={t("弹层", "Sheet")}
        data-layer="sheet"
        data-top={sheet ? "" : undefined}
        style={{ height: at === "fit" ? "auto" : up ? `calc(${Math.max(at, 0.5) * 100}% )` : `${at * 100}%`, maxHeight: `calc(100% - 58px${up ? " - var(--kb)" : ""})`, bottom: up ? "var(--kb)" : full || os === "android" ? 0 : 6 }}
        className={cn(
          "ph-on-kb absolute flex flex-col overflow-clip",
          full ? "bg-background" : "bg-popover",
          os === "android" ? "inset-x-0 rounded-t-[28px]" : full || up ? "inset-x-0 rounded-t-[38px]" : "inset-x-1.5 rounded-[40px]",
          sheet ? shown.id !== first.current && "ph-rise" : "ph-sink",
        )}
        onAnimationEnd={(e) => !sheet && e.target === e.currentTarget && gone()}
      >
        <SheetHandle.Provider value={pull}>
          <Page place={shown} routes={routes} />
        </SheetHandle.Provider>
      </div>
    </div>
  )
}

/** What a sheet's header is pulled by. */
export const SheetHandle = React.createContext<{ onPointerDown: (e: React.PointerEvent) => void } | null>(null)

const DRAWER = 0.8

/** The rest of the app behind the home page, which slides aside to show it. */
export function DrawerHost({ drawer, children }: { drawer?: React.ReactNode; children: React.ReactNode }) {
  const phone = usePhone()
  const main = React.useRef<HTMLDivElement>(null)
  const open = phone.drawer
  const wide = 390 * DRAWER
  const swipe = useDrag({
    axis: "x",
    dir: open ? -1 : 1,
    scale: phone.scale,
    enabled: !!drawer && phone.pages.length === 0,
    onMove: ({ dx }) => {
      const x = Math.max(0, Math.min(wide, (open ? wide : 0) + dx))
      follow(main.current, { transform: `translateX(${x}px)`, borderRadius: "44px" })
    },
    onEnd: ({ dx }, { thrown, cancelled }) => {
      const turn = !cancelled && (Math.abs(dx) > wide / 3 || thrown)
      const to = turn ? !open : open
      // settles from where the finger left it; React hears about it on the side
      follow(main.current, { transform: to ? `translateX(${wide}px)` : "translateX(0)", borderRadius: to ? "44px" : "0px" }, true)
      if (turn) phone.setDrawer(to)
      settled(() => follow(main.current, AT_REST))
    },
  })
  if (!drawer) return <div className="absolute inset-0">{children}</div>
  return (
    <>
      <div className="absolute inset-y-0 left-0 bg-sunken" style={{ width: wide }} inert={!open}>
        {drawer}
      </div>
      <div
        ref={main}
        className={cn("ph-settle absolute inset-0 overflow-clip bg-background", open && "rounded-[44px]")}
        style={open ? { transform: `translateX(${wide}px)` } : undefined}
        {...swipe}
      >
        <div className="absolute inset-0" inert={open}>
          {children}
        </div>
        {open && <button type="button" aria-label={t("收起", "Close")} className="ph-veil absolute inset-0 bg-scrim" onClick={() => phone.setDrawer(false)} />}
      </div>
    </>
  )
}

/** What Android's back would take away next, to show it leaving while the finger is still down. */
function backTarget(phone: PhoneApi) {
  const at = phone.covers.length ? "cover" : phone.sheet ? "sheet" : phone.pages.length ? "page" : null
  if (phone.popover || phone.writer || !at) return null
  return phone.root.current?.querySelector<HTMLElement>(`[data-layer="${at}"][data-top]`) ?? null
}

/** Android's back: from either edge, with a look at where it leads before letting go. */
export function useEdgeBack(phone: PhoneApi) {
  const [arrow, setArrow] = React.useState<{ side: "left" | "right"; y: number; far: number } | null>(null)
  const side = React.useRef<"left" | "right">("left")
  const target = React.useRef<HTMLElement | null>(null)
  const EDGE = 22
  const drag = useDrag({
    axis: "x",
    scale: phone.scale,
    enabled: phone.os === "android",
    from: (e) => {
      const r = phone.root.current!.getBoundingClientRect()
      const x = (e.clientX - r.left) / phone.scale
      if (x > EDGE && x < r.width / phone.scale - EDGE) return false
      side.current = x <= EDGE ? "left" : "right"
      return true
    },
    onStart: () => {
      target.current = backTarget(phone)
    },
    onMove: ({ dx, y }) => {
      const far = Math.max(0, Math.min(1, (side.current === "left" ? dx : -dx) / 110))
      const r = phone.root.current!.getBoundingClientRect()
      setArrow({ side: side.current, y: (y - r.top) / phone.scale, far })
      const sheet = target.current?.dataset.layer === "sheet"
      follow(target.current, sheet ? { transform: `scale(${1 - far * 0.06})` } : { transform: `translateX(${(side.current === "left" ? 1 : -1) * far * 14}px) scale(${1 - far * 0.1})`, borderRadius: `${far * 32}px` })
    },
    onEnd: ({ dx }, { thrown, cancelled }) => {
      const far = side.current === "left" ? dx : -dx
      const go = !cancelled && far > 0 && (far > 48 || thrown)
      setArrow(null)
      const el = target.current
      follow(el, { transform: "none", borderRadius: "0px" }, true)
      settled(() => follow(el, AT_REST))
      if (go) phone.back()
    },
  })
  const hint = arrow && (
    <span
      aria-hidden
      style={{ top: Math.max(60, arrow.y - 20), [arrow.side]: 4 + arrow.far * 14, opacity: 0.3 + arrow.far * 0.7 }}
      className="pointer-events-none absolute grid size-10 place-items-center rounded-full bg-inverse text-inverse-foreground"
    >
      <ArrowLeft className={cn("size-5", arrow.side === "right" && "rotate-180")} />
    </span>
  )
  return [drag, hint] as const
}
