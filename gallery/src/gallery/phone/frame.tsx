import * as React from "react"
import { RotateCcw, Undo2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { IconButton } from "@/registry/jim/ui/button"
import { t } from "../i18n"
import { HomeBar, KeyboardHost, METRICS, NoteHost, PopoverHost, StatusBar } from "./controls"
import { PhoneProvider, type Start, useEngine } from "./engine"
import { DrawerHost, type Routes, SheetHost, Stack, useEdgeBack } from "./layers"
import { type Os, useOs } from "./platform"
import "./phone.css"

/*
 * A phone that works: press it, type in it, swipe it. 390 points wide, drawn smaller to sit beside
 * its neighbours. Until somebody presses it the page scrolls past it and Tab stops at it once;
 * Enter goes in, Esc goes back a step and in the end out again.
 */

const WIDTH = 390
const HEIGHT = 720

export type PhoneApp = {
  firstTab: string
  /** What is under every page: the tabs, or the one page the app is about. */
  Root: React.ComponentType
  Drawer?: React.ComponentType
  routes: Routes
  /** State the pages share, one per phone. */
  Store: React.ComponentType<{ children: React.ReactNode }>
}

export function Phone({ app, start = {}, os: asked, label, caption, height = HEIGHT, dark, scale = 0.72 }: {
  app: PhoneApp
  start?: Start
  /** This platform whatever the page shows. */
  os?: Os
  /** What it shows, for whoever can't see it. */
  label: string
  /** The line under it. */
  caption?: React.ReactNode
  /** In points. */
  height?: number
  /** Dark whatever the page is. */
  dark?: boolean
  scale?: number
}) {
  const shared = useOs()
  const os = asked ?? shared
  const [run, setRun] = React.useState(0)
  const [used, setUsed] = React.useState(false)
  const back = React.useRef<() => void>(() => {})
  // on a narrow window it is drawn smaller still, never cut
  const figure = React.useRef<HTMLElement>(null)
  const [fit, setFit] = React.useState(scale)
  React.useLayoutEffect(() => {
    const room = figure.current?.parentElement
    if (!room) return
    const seen = new ResizeObserver(() => {
      const { paddingLeft, paddingRight } = getComputedStyle(room)
      setFit(Math.min(scale, (room.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)) / WIDTH))
    })
    seen.observe(room)
    return () => seen.disconnect()
  }, [scale])
  return (
    <figure ref={figure} className="relative flex min-w-0 flex-col items-center gap-3 pb-9">
      <Body key={`${os}${run}`} {...{ app, start, os, label, height, dark }} scale={fit} onUsed={() => setUsed(true)} back={back} />
      {caption && <figcaption className="max-w-[17rem] text-center text-small text-muted-foreground">{caption}</figcaption>}
      <div className={cn("absolute bottom-0 flex gap-1", !used && "invisible")}>
        {os === "android" && (
          <IconButton label={t("系统返回", "System back")} size="icon-sm" variant="ghost" onClick={() => back.current()}>
            <Undo2 />
          </IconButton>
        )}
        <IconButton
          label={t("重来", "Start over")}
          size="icon-sm"
          variant="ghost"
          onClick={() => {
            setRun(run + 1)
            setUsed(false)
          }}
        >
          <RotateCcw />
        </IconButton>
      </div>
    </figure>
  )
}

/** idle: Tab stops here once. near: the mouse is over it. in: somebody is using it. */
type Mode = "idle" | "near" | "in"

function Body({ app, start, os, label, height, dark, scale, onUsed, back }: { app: PhoneApp; start: Start; os: Os; label: string; height: number; dark?: boolean; scale: number; onUsed: () => void; back: React.RefObject<() => void> }) {
  const frame = React.useRef<HTMLDivElement>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const [mode, setMode] = React.useState<Mode>("idle")
  const [finger] = React.useState(() => window.matchMedia("(pointer: coarse)").matches)
  const phone = useEngine({ os, scale, live: mode === "in", start, firstTab: app.firstTab, root })
  const [edge, arrow] = useEdgeBack(phone)
  back.current = phone.back
  const enter = () => {
    if (mode !== "in") onUsed()
    setMode("in")
  }

  // in from the keyboard: the keys go on from inside
  const byKey = React.useRef(false)
  React.useLayoutEffect(() => {
    if (mode === "in" && byKey.current) root.current?.focus({ preventScroll: true })
    byKey.current = false
  }, [mode])

  /** Where a press came down on a phone still asleep: nothing inside could hear it. */
  const missed = React.useRef<{ x: number; y: number } | null>(null)
  /** The mouse was already there (Esc, or the page moved under it), so nothing woke the phone first: the press goes to what it is on. */
  const passOn = (e: React.MouseEvent) => {
    const from = missed.current
    missed.current = null
    if (!from || e.target !== frame.current || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8) return
    const on = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("button, input, textarea")
    if (!on || !root.current?.contains(on)) return
    on.focus({ preventScroll: true })
    on.click()
  }

  /** A finger that comes down may only be scrolling the page: it counts once it lifts here. A pan is cancelled instead. */
  const press = (e: React.PointerEvent) => {
    missed.current = e.target === frame.current && e.button === 0 ? { x: e.clientX, y: e.clientY } : null
    if (mode === "in" || e.pointerType === "mouse") return enter()
    const id = e.pointerId
    const off = (u: PointerEvent) => {
      if (u.pointerId !== id) return
      window.removeEventListener("pointerup", off)
      window.removeEventListener("pointercancel", off)
      if (u.type === "pointerup") enter()
    }
    window.addEventListener("pointerup", off)
    window.addEventListener("pointercancel", off)
  }

  // pressed somewhere else: it lets go
  React.useEffect(() => {
    if (mode !== "in") return
    const away = (e: PointerEvent) => {
      if (!frame.current?.closest("figure")?.contains(e.target as Node)) setMode("idle")
    }
    window.addEventListener("pointerdown", away)
    return () => window.removeEventListener("pointerdown", away)
  }, [mode])

  // what had the focus went away with its layer: the one in front takes it, so keys go on working
  const front = [phone.tab, phone.pages.length, phone.covers.length, phone.sheet?.id, phone.drawer].join()
  const was = React.useRef(front)
  React.useEffect(() => {
    if (was.current === front) return
    was.current = front
    const here = document.activeElement
    // a page on its way out still holds it for a moment
    if (mode === "in" && (here === document.body || !here || here === frame.current || here.closest("[inert]"))) root.current?.focus({ preventScroll: true })
  }, [front, mode])

  const { Store, Root, Drawer, routes } = app
  const look = phone.look
  const m = METRICS[os]
  return (
    <div
      ref={frame}
      role="group"
      aria-label={t(`${label}。可以操作，按回车进入，按 Esc 返回`, `${label}. You can use it: Enter to go in, Esc to go back`)}
      tabIndex={mode === "in" ? -1 : 0}
      data-theme={look.skin}
      style={{ zoom: scale }}
      className={os === "ios" ? "rounded-[52px]" : "rounded-[40px]"}
      onPointerEnter={() => mode === "idle" && setMode("near")}
      onPointerLeave={() => mode === "near" && setMode("idle")}
      onPointerDownCapture={press}
      onClick={passOn}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation()
          if (phone.back()) return
          setMode("idle")
          frame.current?.focus({ preventScroll: true })
        } else if (e.key === "Enter" && e.target === frame.current) {
          e.preventDefault()
          byKey.current = true
          enter()
        }
      }}
    >
      <div
        ref={root}
        tabIndex={-1}
        data-os={os}
        data-live={mode}
        inert={mode === "idle" && !finger}
        onPointerDownCapture={edge.onPointerDown}
        // a button doesn't take the cursor from a field: the keyboard would go, and the button slide out from under the finger before it lifts
        onMouseDown={(e) => phone.writer && (e.target as Element).closest("button") && e.preventDefault()}
        style={{ width: WIDTH, height, "--ph-scale": look.text ?? 1, "--kb": phone.writer ? `${m.keyboard}px` : "0px" } as React.CSSProperties}
        className={cn(
          // clip, not hidden: nothing may scroll the screen itself (the keyboard waits below its edge)
          "ph relative isolate overflow-clip border-[1.5px] border-input bg-background text-foreground outline-none select-none",
          (dark || look.dark) && "dark",
          os === "ios" ? "rounded-[52px]" : "rounded-[40px]",
        )}
      >
        <PhoneProvider value={phone}>
          <Store>
            <div className="absolute inset-0" inert={!!phone.sheet || phone.covers.length > 0}>
              {/* pages lie over the drawer too: back from one, it is still open */}
              <Stack pages={phone.pages} routes={routes} onBack={phone.pop}>
                <DrawerHost drawer={Drawer && <Drawer />}>
                  <Root />
                </DrawerHost>
              </Stack>
            </div>
            <SheetHost routes={routes} />
            <Stack covering pages={phone.covers} routes={routes} onBack={phone.uncover} />
            <NoteHost lift={phone.pages.length || phone.sheet ? m.home + 60 : m.tabs + 12} />
            <KeyboardHost />
            <PopoverHost height={height} />
          </Store>
          {arrow}
          {/* a page that is dark whatever the theme takes the bars with it */}
          <div className={cn("pointer-events-none absolute inset-0 text-foreground", phone.covers.at(-1)?.props?.dark === true && "dark")}>
            <StatusBar />
            <HomeBar />
          </div>
        </PhoneProvider>
      </div>
    </div>
  )
}

/** The caption of a phone that isn't forced dark: light, unless the page itself is dark. */
export const AsPage = ({ light, dark }: { light: string; dark: string }) => (
  <>
    <span className="dark:hidden">{light}</span>
    <span className="hidden dark:inline">{dark}</span>
  </>
)

/** Phones side by side; `shot` names the picture scripts/phone-shots.mjs takes of them for the docs. */
export function Phones({ shot, children }: { shot?: string; children: React.ReactNode }) {
  return (
    <div data-shot={shot} className="flex flex-wrap items-start justify-center gap-x-8 gap-y-6 p-2 max-sm:gap-x-0">
      {children}
    </div>
  )
}
