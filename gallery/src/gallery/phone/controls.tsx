import * as React from "react"
import { ArrowLeft, ChevronLeft, ChevronRight, Delete, CornerDownLeft, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { t } from "../i18n"
import { type MenuItem, usePhone } from "./engine"
import { useDrag, useHold } from "./gestures"
import { SheetHandle } from "./layers"

/* What the phones' pages are made of. One set of parts; each draws itself the platform's way. */

/** The fixed distances of a screen, in points / dp. */
export const METRICS = {
  ios: { status: 54, top: 106, home: 34, tabs: 96, keyboard: 334 },
  android: { status: 40, top: 104, home: 24, tabs: 88, keyboard: 316 },
} as const
export const useMetrics = () => METRICS[usePhone().os]

/* ---------- pressing ---------- */

/** Anything to press. Android answers with a ripple from the finger, iOS by dimming (a row: by a fill). */
export function Press({ onPress, onHold, row, className, children, ...props }: Omit<React.ComponentProps<"button">, "onClick"> & { onPress?: (e: React.MouseEvent<HTMLButtonElement>) => void; onHold?: (at: { x: number; y: number }) => void; row?: boolean }) {
  const { os } = usePhone()
  const [drop, setDrop] = React.useState<{ id: number; x: number; y: number } | null>(null)
  const hold = useHold((at) => onHold?.(at))
  return (
    <button
      type="button"
      {...props}
      {...(onHold ? hold : {})}
      onPointerDown={(e) => {
        if (onHold) hold.onPointerDown(e)
        if (os !== "android" || e.currentTarget.disabled) return
        const r = e.currentTarget.getBoundingClientRect()
        setDrop({ id: e.timeStamp, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
      }}
      onClick={onPress}
      className={cn("ph-press text-left disabled:opacity-40", row && "ph-row", className)}
    >
      {children}
      {drop && (
        <span className="ph-ripple" aria-hidden>
          <span key={drop.id} style={{ left: `${drop.x}%`, top: `${drop.y}%` }} onAnimationEnd={() => setDrop(null)} />
        </span>
      )}
    </button>
  )
}

/** The count on a corner; no number: a dot. */
export function Count({ n, className }: { n?: number; className?: string }) {
  return <span aria-hidden className={cn("ph-caption absolute -top-1 -right-1 grid min-w-[18px] place-items-center rounded-full bg-primary px-1 font-medium text-primary-foreground", n === undefined && "size-2.5 min-w-0 bg-destructive px-0", className)}>{n}</span>
}

/** A round control of the bars. iOS: glass, 44. Android: a bare icon, 48 to touch. */
export const Round = ({ label, count, className, children, onPress, ...props }: { label: string; count?: number; className?: string; children: React.ReactNode; onPress?: (e: React.MouseEvent<HTMLButtonElement>) => void; disabled?: boolean }) => {
  const { os } = usePhone()
  return (
    <Press aria-label={count ? t(`${label}，${count} 条`, `${label}, ${count}`) : label} onPress={onPress} {...props} className={cn("relative grid shrink-0 place-items-center rounded-full", os === "ios" ? "ph-raised size-11 [&_svg]:size-5" : "size-12 [&_svg]:size-6", className)}>
      {children}
      {count ? <Count n={count} className={os === "android" ? "top-1 right-1" : undefined} /> : null}
    </Press>
  )
}

export function Btn({ children, primary, small, danger, className, onPress, disabled }: { children: React.ReactNode; primary?: boolean; small?: boolean; danger?: boolean; className?: string; onPress?: (e: React.MouseEvent<HTMLButtonElement>) => void; disabled?: boolean }) {
  return (
    <Press onPress={onPress} disabled={disabled} className={cn("grid place-items-center rounded-full px-5 text-center", small ? "ph-sub min-h-11 px-4 font-medium" : "ph-head min-h-12", primary ? "bg-primary text-primary-foreground" : "bg-muted", danger && "text-destructive", className)}>
      {children}
    </Press>
  )
}

/* ---------- the bars ---------- */

/** Whether the page's list has been scrolled: Android's top bar takes a tone then. */
const Scrolled = React.createContext<[boolean, (v: boolean) => void]>([false, () => {}])
/** A page: its bar and its list know of each other. */
export function Screen({ grouped, children }: { grouped?: boolean; children: React.ReactNode }) {
  return (
    <Scrolled.Provider value={React.useState(false)}>
      <div className={cn("absolute inset-0 flex flex-col", grouped ? "bg-sunken [--background:var(--sunken)]" : "bg-background")}>{children}</div>
    </Scrolled.Provider>
  )
}

/** A page's own top: the way back or the title, and at most three round buttons. It stays where it is. */
export function TopBar({ title, large, back, note, actions }: { title?: React.ReactNode; large?: boolean; back?: boolean | (() => void); note?: React.ReactNode; actions?: React.ReactNode }) {
  const phone = usePhone()
  const m = useMetrics()
  const [scrolled] = React.useContext(Scrolled)
  const ios = phone.os === "ios"
  return (
    <div className={cn("absolute inset-x-0 top-0", !ios && "transition-colors", !ios && (scrolled ? "bg-muted" : "bg-background"))}>
      {ios && <div className="ph-fade-top pointer-events-none absolute inset-x-0 top-0 h-[132px]" />}
      <div className={cn("relative flex items-end", ios ? "gap-2.5 px-4 pb-2" : cn("gap-1 pr-1 pb-2", back ? "pl-1" : "pl-4"))} style={{ height: m.top }}>
        {back && (
          <Round label={t("返回", "Back")} onPress={typeof back === "function" ? back : phone.pop}>
            {ios ? <ChevronLeft /> : <ArrowLeft />}
          </Round>
        )}
        <div className={cn("flex min-w-0 flex-1 items-center gap-2", ios ? "min-h-11" : "min-h-12")}>
          <span className={cn("truncate", large || !ios ? "ph-title" : "ph-head")}>{title}</span>
          {note && <span className="ph-foot shrink-0 text-muted-foreground">{note}</span>}
        </div>
        {actions}
      </div>
    </div>
  )
}

export function TabBar({ items }: { items: { key: string; icon: React.ReactNode; label: string; count?: number }[] }) {
  const { os, tab, setTab } = usePhone()
  const ios = os === "ios"
  return (
    <div role="tablist" aria-label={t("主导航", "Main")} className={cn("absolute flex [--ph-scale:1]", ios ? "ph-raised inset-x-[22px] bottom-[22px] h-[62px] rounded-full p-1" : "inset-x-0 bottom-0 h-[88px] bg-muted px-2 pt-1.5 pb-6")}>
      {items.map((it) => {
        const on = it.key === tab
        return (
          <Press key={it.key} role="tab" aria-selected={on} onPress={() => setTab(it.key)} className={cn("relative flex flex-1 flex-col items-center justify-center gap-1 rounded-full [&_svg]:size-6", ios && on && "bg-muted", !on && "text-muted-foreground")}>
            <span className={cn("relative grid place-items-center", !ios && "h-8 w-14 rounded-full", !ios && on && "bg-input")}>
              {it.icon}
              {it.count ? <Count n={it.count} className={ios ? "-right-3" : "top-0 right-1"} /> : null}
            </span>
            <span className="ph-tab">{it.label}</span>
            {it.count ? <span className="sr-only">{t(`${it.count} 条`, `${it.count} new`)}</span> : null}
          </Press>
        )
      })}
    </div>
  )
}

/** A sheet's top, and what it is pulled by. iOS ends it with ✕; Android closes by pressing outside or going back, and keeps the ✕ for a sheet that leaves no outside. */
export function SheetHead({ title, actions, close }: { title: React.ReactNode; actions?: React.ReactNode; close?: boolean }) {
  const phone = usePhone()
  const handle = React.useContext(SheetHandle)
  const ios = phone.os === "ios"
  return (
    <div {...handle} className="shrink-0 cursor-grab touch-none active:cursor-grabbing">
      <span className={cn("mx-auto block rounded-full bg-input", ios ? "mt-1.5 h-[5px] w-9" : "mt-4 h-1 w-8 bg-faint-foreground")} />
      <div className={cn("flex items-center px-4 pb-2", ios ? "gap-2.5 pt-2.5" : "gap-1 pt-3 pr-2")}>
        <span className={cn("ph-title3 min-w-0 flex-1 truncate", !ios && "py-2")}>{title}</span>
        {actions}
        {(ios || close) && (
          <Round label={t("关闭", "Close")} onPress={phone.closeSheet}>
            <X />
          </Round>
        )}
      </div>
    </div>
  )
}

/* ---------- lists ---------- */

/** What scrolls. It runs under the bars: `top` / `bottom` keep the first and last line clear of them. */
export function Scroll({ top, bottom = 40, startAt, className, children, ref, ...props }: Omit<React.ComponentProps<"div">, "ref"> & { top?: number; bottom?: number | string; startAt?: number; ref?: React.Ref<HTMLDivElement> }) {
  const m = useMetrics()
  const [, setScrolled] = React.useContext(Scrolled)
  const own = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => own.current!)
  React.useLayoutEffect(() => {
    if (startAt && own.current) own.current.scrollTop = startAt
  }, [startAt])
  return (
    <div
      ref={own}
      {...props}
      onScroll={(e) => {
        setScrolled(e.currentTarget.scrollTop > 4)
        props.onScroll?.(e)
      }}
      style={{ paddingTop: top ?? m.top + 10, paddingBottom: bottom, ...props.style }}
      className={cn("ph-scroll ph-on-kb relative flex min-h-0 flex-1 flex-col px-4 [&>*]:shrink-0", className)}
    >
      {children}
    </div>
  )
}

/** Something wide in its own strip: whatever way it is dragged there, it is the strip that moves. */
export function Strip({ className, children }: { className?: string; children: React.ReactNode }) {
  const { scale } = usePhone()
  const box = React.useRef<HTMLDivElement>(null)
  const from = React.useRef(0)
  const drag = useDrag({
    axis: "x",
    scale,
    onStart: () => {
      from.current = box.current?.scrollLeft ?? 0
    },
    onMove: ({ dx }) => {
      if (box.current) box.current.scrollLeft = from.current - dx
    },
    onEnd: ({ vx }) => box.current?.scrollBy({ left: -vx * 180, behavior: "smooth" }),
  })
  return (
    <div ref={box} {...drag} className={cn("-mx-4 flex touch-pan-y gap-1.5 overflow-hidden px-4 [&>*]:shrink-0", className)}>
      {children}
    </div>
  )
}

/** Rows that belong together, on one filled card. */
export const Rows = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("overflow-hidden rounded-[22px] bg-popover", className)}>{children}</div>

type RowProps = { icon?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; end?: React.ReactNode; last?: boolean; strong?: boolean; quiet?: boolean; more?: boolean; wrap?: boolean; onPress?: (e: React.MouseEvent<HTMLButtonElement>) => void; onHold?: (at: { x: number; y: number }) => void; className?: string; label?: string }
export function Row({ icon, title, sub, end, last, strong, quiet, more, wrap: asked, onPress, onHold, className, label }: RowProps) {
  // text made larger gets more lines, not fewer words
  const wrap = asked || (usePhone().look.text ?? 1) > 1
  const inside = (
    <>
      {icon && <span className="grid w-7 shrink-0 place-items-center text-muted-foreground [&_svg]:size-[22px]">{icon}</span>}
      {/* the line starts where the text does */}
      <span className={cn("flex min-h-[56px] min-w-0 flex-1 items-center gap-3 py-2 pr-4", !last && "border-b-[0.5px] border-input")}>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={cn("ph-body", !wrap && "truncate", strong && "font-semibold", quiet && "text-muted-foreground")}>{title}</span>
          {sub && <span className={cn("ph-foot text-muted-foreground", !wrap && "truncate")}>{sub}</span>}
        </span>
        {/* numbers keep their line whatever the text size */}
        {end !== undefined && <span className="ph-foot tabular shrink-0 whitespace-nowrap text-muted-foreground">{end}</span>}
        {more && <ChevronRight className="-mr-1 size-4 shrink-0 text-faint-foreground" />}
      </span>
    </>
  )
  const look = cn("flex w-full items-center gap-3 pl-4", className)
  return onPress ? (
    <Press row onPress={onPress} onHold={onHold} aria-label={label} className={look}>
      {inside}
    </Press>
  ) : (
    <div className={look}>{inside}</div>
  )
}

export type SwipeAction = { label: string; icon: React.ReactNode; onPick: () => void }
const ACTION = 76

/**
 * A row whose actions show at its right end when it is swiped left; all the way does the outermost.
 * Swiping right only closes an open row: on a closed one it belongs to the page. The same actions
 * are in the menu a long press opens.
 */
export function SwipeRow({ actions, full, defaultOpen, last, ...row }: RowProps & { actions: SwipeAction[]; full?: boolean; defaultOpen?: boolean }) {
  const phone = usePhone()
  const face = React.useRef<HTMLDivElement>(null)
  const behind = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(!!defaultOpen)
  const tray = actions.length * ACTION
  const place = (x: number, settle: boolean) => {
    face.current?.classList.toggle("ph-settle", settle)
    if (face.current) face.current.style.transform = x ? `translateX(${x}px)` : ""
    // out of sight while the row is shut, or its colour shows at the card's round corners
    if (behind.current) behind.current.style.visibility = x || settle ? "visible" : "hidden"
  }
  // said the moment it starts to move, not when it has stopped: a quick second swipe starts from the truth
  const set = (to: boolean) => {
    setOpen(to)
    place(to ? -tray : 0, true)
  }
  const run = (a: SwipeAction) => {
    set(false)
    a.onPick()
  }
  const drag = useDrag({
    axis: "x",
    dir: open ? undefined : -1,
    scale: phone.scale,
    onMove: ({ dx }) => place(Math.min(0, (open ? -tray : 0) + dx), false),
    onEnd: ({ dx }, { thrown, cancelled }) => {
      const x = (open ? -tray : 0) + dx
      if (!cancelled && full && x < -tray - 60) return run(actions[actions.length - 1])
      set(!cancelled && (thrown ? dx < 0 : x < -tray / 2))
    },
  })
  return (
    <div className="relative overflow-clip" {...drag}>
      <div ref={behind} className="absolute inset-y-0 right-0 flex" style={defaultOpen ? undefined : { visibility: "hidden" }} inert={!open} onTransitionEnd={(e) => e.stopPropagation()}>
        {actions.map((a, i) => (
          <Press key={a.label} onPress={() => run(a)} style={{ width: ACTION }} className={cn("ph-foot flex flex-col items-center justify-center gap-1 font-medium [&_svg]:size-5", i === actions.length - 1 ? "bg-primary text-primary-foreground" : "bg-muted")}>
            {a.icon}
            {a.label}
          </Press>
        ))}
      </div>
      <div ref={face} onTransitionEnd={() => !open && behind.current && (behind.current.style.visibility = "hidden")} className="relative bg-popover" style={defaultOpen ? { transform: `translateX(${-tray}px)` } : undefined}>
        <Row {...row} last={last} onPress={open ? () => set(false) : row.onPress} onHold={(at) => phone.menu(at, actions.map((a) => ({ ...a, onPick: a.onPick })))} />
      </div>
    </div>
  )
}

/** A row that has gone folds away; the ones below come up. */
export function Fold({ gone, onGone, children }: { gone: boolean; onGone: () => void; children: React.ReactNode }) {
  const latest = React.useRef(onGone)
  latest.current = onGone
  React.useEffect(() => {
    if (!gone) return
    const timer = window.setTimeout(() => latest.current(), 260)
    return () => window.clearTimeout(timer)
  }, [gone])
  return (
    <div className="ph-fold" data-gone={gone ? "" : undefined}>
      <div>{children}</div>
    </div>
  )
}

/** A few to choose from, one of them on. */
export function Choice<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-muted p-0.5">
      {options.map((o) => (
        <Press key={o.value} role="radio" aria-checked={o.value === value} onPress={() => onChange(o.value)} className={cn("ph-sub grid min-h-11 flex-1 place-items-center rounded-full px-2 text-center", o.value === value ? "bg-background font-medium" : "text-muted-foreground")}>
          {o.label}
        </Press>
      ))}
    </div>
  )
}

/* ---------- over everything ---------- */

/** The menu or the question, beside what opened it. Android asks in the middle, over a scrim. */
export function PopoverHost({ height }: { height: number }) {
  const phone = usePhone()
  const p = phone.popover
  const box = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (!p) return
    const opener = document.activeElement as HTMLElement | null
    if (phone.live) box.current?.querySelector("button")?.focus({ preventScroll: true })
    return () => {
      if (opener?.isConnected && phone.root.current?.contains(opener)) opener.focus({ preventScroll: true })
    }
    // once per popover
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p])
  if (!p) return null
  const ios = phone.os === "ios"
  const pick = (run?: () => void) => () => {
    phone.closePopover()
    run?.()
  }
  const right = p.at.x + p.at.w / 2 > 195
  const down = p.at.y < height * 0.55
  const wide = p.kind === "menu" ? 226 : 250
  const side = { left: Math.max(12, Math.min(390 - 12 - wide, right ? p.at.x + p.at.w - wide : p.at.x)) }
  // iOS 26's menu grows out of the button and covers it; Android's hangs under it
  const under = p.at.h ? (ios && p.kind === "menu" ? p.at.y : p.at.y + p.at.h + 6) : p.at.y + 8
  const place = down ? { top: under, ...side } : { bottom: height - p.at.y + (p.kind === "menu" ? 8 : 14), ...side }
  if (p.kind === "ask" && !ios)
    return (
      <div className="absolute inset-0 grid place-items-center px-8">
        <div aria-hidden className="ph-veil absolute inset-0 bg-scrim" onClick={phone.closePopover} />
        <div ref={box} role="alertdialog" aria-label={p.title} className="animate-pop-in relative flex w-full flex-col gap-4 rounded-[28px] bg-popover p-6">
          <span className="ph-title">{p.title}</span>
          {p.body && <span className="ph-sub text-muted-foreground">{p.body}</span>}
          <div className="mt-2 flex justify-end gap-1">
            <Press onPress={phone.closePopover} className="ph-sub min-h-12 rounded-full px-4 font-medium">
              {t("取消", "Cancel")}
            </Press>
            <Press onPress={pick(p.onYes)} className="ph-sub min-h-12 rounded-full px-4 font-medium text-destructive">
              {p.action}
            </Press>
          </div>
        </div>
      </div>
    )
  return (
    <div className="absolute inset-0">
      <button type="button" tabIndex={-1} aria-label={t("取消", "Cancel")} className="absolute inset-0" onClick={phone.closePopover} />
      {p.kind === "menu" ? (
        <div ref={box} role="menu" style={{ width: wide, ...place }} className={cn("ph-raised animate-pop-in absolute py-2", ios ? "rounded-[26px]" : "rounded-[16px]")}>
          {p.items.map((it, i) => (
            <React.Fragment key={it.label}>
              {it.danger && i > 0 && <hr className="my-2 border-t-[0.5px] border-input" />}
              <Press role="menuitem" onPress={pick(it.onPick)} className={cn("ph-body flex w-full items-center gap-3.5 px-5 [&_svg]:size-5", ios ? "h-11" : "h-12", it.danger && "text-destructive")}>
                {it.icon}
                {it.label}
              </Press>
            </React.Fragment>
          ))}
        </div>
      ) : (
        <div ref={box} role="alertdialog" aria-label={p.title} style={{ width: wide, ...place }} className="ph-raised animate-pop-in absolute flex flex-col gap-3 rounded-[28px] p-3.5 pt-4 text-center">
          <span className="ph-sub font-medium">{p.title}</span>
          {p.body && <span className="ph-foot -mt-2 text-muted-foreground">{p.body}</span>}
          <Btn danger onPress={pick(p.onYes)}>
            {p.action}
          </Btn>
        </div>
      )}
    </div>
  )
}

/** One message at a time. iOS: from the top, away with a push up. Android: a snackbar over the bottom bar. */
export function NoteHost({ lift }: { lift: number }) {
  const phone = usePhone()
  const { note, os } = phone
  const ios = os === "ios"
  const el = React.useRef<HTMLDivElement>(null)
  const flick = useDrag({
    axis: "y",
    dir: ios ? -1 : 1,
    scale: phone.scale,
    onMove: ({ dy }) => {
      if (el.current) el.current.style.transform = `translateY(${dy}px)`
    },
    onEnd: ({ dy }, { thrown, cancelled }) => {
      if (!cancelled && (Math.abs(dy) > 24 || thrown)) phone.hush()
      else if (el.current) el.current.style.transform = ""
    },
  })
  return (
    <div className="pointer-events-none absolute inset-x-0 flex justify-center px-4" style={ios ? { top: 62 } : { bottom: `calc(${lift}px + var(--kb))` }} role="status">
      {note && (
        <div key={note.id} ref={el} {...flick} className={cn("animate-fade-in pointer-events-auto flex min-h-12 touch-none items-center gap-1 bg-inverse py-1 text-inverse-foreground", ios ? "max-w-full rounded-full pr-1.5 pl-5" : "w-full rounded-[8px] pr-1 pl-4")}>
          <span className={cn("ph-sub min-w-0 flex-1 truncate font-medium", !note.undo && "pr-3.5")}>{note.text}</span>
          {note.undo && (
            <Press
              onPress={() => {
                note.undo?.()
                phone.hush()
              }}
              className="ph-sub grid min-h-11 place-items-center rounded-full px-3.5 font-semibold underline underline-offset-4"
            >
              {t("撤销", "Undo")}
            </Press>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- writing ---------- */

const coarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches

/**
 * A field. Pressing it brings the drawn keyboard up. A real keyboard types into it as well; on a
 * real phone only the drawn one does, or the phone's own would cover the page.
 */
export function TextBox({ value, onChange, onEnter, placeholder, label, many, ready = [], autoFocus, shown, className, ref }: { value: string; onChange: (v: string) => void; onEnter?: () => void; placeholder: string; label: string; many?: boolean; ready?: string[]; autoFocus?: boolean; /** The keyboard is up to begin with, though nobody has pressed the field. */ shown?: boolean; className?: string; ref?: React.Ref<HTMLElement> }) {
  const { setWriter } = usePhone()
  const el = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  React.useImperativeHandle(ref, () => el.current as HTMLElement)
  const now = React.useRef({ value, onChange, onEnter })
  now.current = { value, onChange, onEnter }
  const edit = React.useCallback((change: (before: string, after: string) => [string, number]) => {
    const { value: v } = now.current
    const at = el.current?.selectionStart ?? v.length
    const end = el.current?.selectionEnd ?? at
    const [next, caret] = change(v.slice(0, at), v.slice(end))
    now.current.onChange(next)
    requestAnimationFrame(() => el.current?.setSelectionRange(caret, caret))
  }, [])
  const words = ready.join("\n")
  const focused = React.useRef(false)
  const tell = React.useCallback(
    () =>
      setWriter({
        insert: (text) => edit((a, b) => [a + text + b, a.length + text.length]),
        erase: () => edit((a, b) => [a.slice(0, -1) + b, Math.max(0, a.length - 1)]),
        enter: () => (now.current.onEnter ? now.current.onEnter() : edit((a, b) => [`${a}\n${b}`, a.length + 1])),
        ready: words ? words.split("\n") : [],
      }),
    [edit, setWriter, words],
  )
  React.useEffect(() => {
    if (focused.current) tell()
  }, [tell])
  React.useEffect(() => {
    if (shown) tell()
    // to begin with only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  React.useEffect(() => {
    if (autoFocus) el.current?.focus({ preventScroll: true })
  }, [autoFocus])
  const shared = {
    ref: el,
    value,
    placeholder,
    "aria-label": label,
    readOnly: coarse(),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    onFocus: () => {
      focused.current = true
      tell()
    },
    onBlur: () => {
      focused.current = false
      setWriter(null)
    },
  }
  if (!many)
    return (
      <input
        {...shared}
        type="text"
        onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && onEnter?.()}
        className={cn("ph-body min-w-0 flex-1 bg-transparent outline-none placeholder:text-faint-foreground", className)}
      />
    )
  return (
    // as tall as its text, up to about five lines, then it scrolls inside
    <div className={cn("ph-body relative max-h-[140px] min-w-0 flex-1 overflow-y-auto", className)}>
      <div className="relative">
        <span aria-hidden className="invisible block py-[7.5px] break-words whitespace-pre-wrap">
          {value || " "}
          {value.endsWith("\n") && " "}
        </span>
        <textarea {...shared} rows={1} className="absolute inset-0 size-full resize-none overflow-hidden bg-transparent py-[7.5px] outline-none placeholder:text-faint-foreground" />
      </div>
    </div>
  )
}

const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]

/** The system's keyboard, drawn: its keys type, and its top row holds a few ready lines. */
export function KeyboardHost() {
  const { writer, os } = usePhone()
  const m = useMetrics()
  const [last, setLast] = React.useState(writer)
  if (writer && writer !== last) setLast(writer)
  const w = writer ?? last
  const ios = os === "ios"
  const key = cn("ph-press grid h-[42px] min-w-0 flex-1 place-items-center bg-background", ios ? "rounded-[8px]" : "rounded-[6px]")
  const cap = "text-title font-normal"
  return (
    <div
      aria-hidden
      // the field keeps the cursor
      onPointerDown={(e) => e.preventDefault()}
      style={{ height: m.keyboard, bottom: writer ? 0 : -m.keyboard - 8 }}
      className={cn("ph-on-kb absolute inset-x-0 flex flex-col gap-[9px] bg-muted px-1.5 pt-1.5", ios && "rounded-t-[26px]", !writer && "invisible [transition-property:bottom,visibility]")}
    >
      <div className="flex h-10 items-center gap-1 overflow-hidden px-1">
        {w?.ready.map((line) => (
          <button key={line} type="button" tabIndex={-1} onClick={() => w.insert(line)} className="ph-press text-body h-9 shrink-0 rounded-full bg-background px-3.5">
            {line}
          </button>
        ))}
      </div>
      {KEYS.map((row, i) => (
        <div key={row} className={cn("flex justify-center gap-1.5", i === 1 && "px-[18px]")}>
          {i === 2 && <span className="w-[46px] shrink-0" />}
          {row.split("").map((k) => (
            <button key={k} type="button" tabIndex={-1} onClick={() => w?.insert(k)} className={cn(key, cap)}>
              {k}
            </button>
          ))}
          {i === 2 && (
            <button type="button" tabIndex={-1} onClick={() => w?.erase()} className={cn(key, "w-[46px] flex-none bg-input")}>
              <Delete className="size-5" />
            </button>
          )}
        </div>
      ))}
      <div className="flex gap-1.5">
        <button type="button" tabIndex={-1} onClick={() => w?.insert(t("，", ", "))} className={cn(key, "text-body w-[60px] flex-none")}>
          {t("，", ",")}
        </button>
        <button type="button" tabIndex={-1} onClick={() => w?.insert(" ")} className={cn(key, "text-body")}>
          {t("空格", "space")}
        </button>
        <button type="button" tabIndex={-1} onClick={() => w?.enter()} className={cn(key, "text-body w-[84px] flex-none bg-input")}>
          {ios ? t("换行", "return") : <CornerDownLeft className="size-5" />}
        </button>
      </div>
    </div>
  )
}

export function StatusBar() {
  const { os } = usePhone()
  const signal = (
    <svg viewBox="0 0 66 14" className="h-[13px] w-[62px] fill-current">
      <rect x="0" y="8" width="3.2" height="5" rx="1" />
      <rect x="4.8" y="5.6" width="3.2" height="7.4" rx="1" />
      <rect x="9.6" y="3" width="3.2" height="10" rx="1" />
      <rect x="14.4" y="0.4" width="3.2" height="12.6" rx="1" />
      <path d="M30 3.2c2.3 0 4.400.900 6 2.400l1.300-1.400A10.700 10.700 0 0 0 30 1.200c-2.800 0-5.400 1.100-7.300 3L24 5.600a8.700 8.700 0 0 1 6-2.400Zm0 3.900c1.300 0 2.400.500 3.300 1.300l1.300-1.400A6.700 6.700 0 0 0 30 5.100c-1.800 0-3.400.700-4.600 1.900l1.300 1.400c.900-.800 2-1.300 3.300-1.300Zm0 3.700L32 13l-2-.100L28 13l2-2.200Z" />
      <rect x="42.500" y="1" width="20" height="11.500" rx="3.500" fill="none" stroke="currentColor" opacity=".5" />
      <rect x="44" y="2.500" width="17" height="8.500" rx="2.200" />
      <rect x="63.500" y="5" width="1.800" height="3.600" rx=".9" opacity=".5" />
    </svg>
  )
  if (os === "android")
    return (
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex h-10 items-center justify-between px-6">
        <span className="text-body font-medium">9:41</span>
        <span className="ph-island absolute top-2.5 left-1/2 size-5 -translate-x-1/2 rounded-full" />
        {signal}
      </div>
    )
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex h-[54px] items-center justify-between px-9 pt-2">
      <span className="text-heading w-14 text-center font-semibold">9:41</span>
      <span className="ph-island h-[34px] w-[118px] rounded-full" />
      {signal}
    </div>
  )
}

export const HomeBar = () => {
  const { os } = usePhone()
  return <span aria-hidden className={cn("pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-foreground", os === "ios" ? "bottom-2 h-[5px] w-[136px]" : "bottom-2.5 h-1 w-[108px]")} />
}

export type { MenuItem }
