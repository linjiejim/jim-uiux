import * as React from "react"
import type { Os } from "./platform"

/*
 * What a phone is doing: which page is in front, what lies over it, whether the keyboard is up.
 * Layers, back to front: the tab's own page, pages pushed over it, a sheet, pages that cover the
 * sheet, a menu or a question, a message, the keyboard. `back()` takes away the frontmost one,
 * which is what Android's back does and what Esc does here.
 */

export type Place = { name: string; props?: Record<string, unknown> }
export type Kept = Place & { id: number }
/** `at`: the share of the screen it takes, or as tall as what is in it. `grows`: pull it up to full. */
export type SheetPlace = Place & { at: number | "fit"; grows?: boolean }

export type MenuItem = { label: string; icon?: React.ReactNode; danger?: boolean; onPick?: () => void }
/** Where something was pressed, in the phone's points. */
export type Box = { x: number; y: number; w: number; h: number }
export type Popover =
  | { kind: "menu"; at: Box; items: MenuItem[] }
  | { kind: "ask"; at: Box; title: string; body?: string; action: string; onYes?: () => void }

export type Note = { id: number; text: string; undo?: () => void }

/** The field the keyboard types into. */
export type Writer = { insert: (text: string) => void; erase: () => void; enter: () => void; ready: string[] }

export type Look = { dark?: boolean; skin?: string; text?: number }

export type Start = {
  tab?: string
  pages?: Place[]
  sheet?: SheetPlace
  covers?: Place[]
  drawer?: boolean
  note?: { text: string; undo?: boolean }
  look?: Look
}

export type PhoneApi = {
  os: Os
  scale: number
  /** Somebody has pressed it: things may move on by themselves, lists scroll. */
  live: boolean
  root: React.RefObject<HTMLDivElement | null>
  tab: string
  setTab: (tab: string) => void
  pages: Kept[]
  push: (name: string, props?: Record<string, unknown>) => void
  pop: () => void
  sheet: (SheetPlace & { id: number }) | null
  openSheet: (place: SheetPlace) => void
  closeSheet: () => void
  /** Pulled up to full, or asked to be. */
  tall: boolean
  growSheet: () => void
  covers: Kept[]
  /** A page over everything, a sheet included: back from it is where you were. */
  cover: (name: string, props?: Record<string, unknown>) => void
  uncover: () => void
  /** Away for good: the sheet closes first, then the page goes in under it. */
  leaveFor: (name: string, props?: Record<string, unknown>) => void
  popover: Popover | null
  menu: (at: Element | { x: number; y: number } | null, items: MenuItem[]) => void
  ask: (at: Element | null, q: { title: string; body?: string; action: string; onYes?: () => void }) => void
  closePopover: () => void
  note: Note | null
  say: (text: string, undo?: () => void) => void
  hush: () => void
  drawer: boolean
  setDrawer: (open: boolean) => void
  writer: Writer | null
  setWriter: React.Dispatch<React.SetStateAction<Writer | null>>
  look: Look
  setLook: (look: Look) => void
  /** The keyboard goes away. */
  putAway: () => void
  back: () => boolean
}

const Ctx = React.createContext<PhoneApi | null>(null)
export const PhoneProvider = Ctx.Provider
export function usePhone(): PhoneApi {
  const api = React.useContext(Ctx)
  if (!api) throw new Error("usePhone outside a <Phone>")
  return api
}

/** How long a sheet takes to go before the page under it can push. */
const SHEET_GONE_MS = 260
const NOTE_MS = 4000
const UNDO_MS = 8000

export function useEngine({ os, scale, live, start, firstTab, root }: { os: Os; scale: number; live: boolean; start: Start; firstTab: string; root: React.RefObject<HTMLDivElement | null> }): PhoneApi {
  const next = React.useRef(1)
  const keep = <P extends Place>(p: P): P & { id: number } => ({ ...p, id: next.current++ })
  const [tab, setTabState] = React.useState(start.tab ?? firstTab)
  const [pages, setPages] = React.useState<Kept[]>(() => (start.pages ?? []).map(keep))
  const [sheet, setSheet] = React.useState<(SheetPlace & { id: number }) | null>(() => (start.sheet ? keep(start.sheet) : null))
  const [tall, setTall] = React.useState(false)
  const [covers, setCovers] = React.useState<Kept[]>(() => (start.covers ?? []).map(keep))
  const [popover, setPopover] = React.useState<Popover | null>(null)
  const [note, setNote] = React.useState<Note | null>(() => (start.note ? { id: 0, text: start.note.text, undo: start.note.undo ? () => {} : undefined } : null))
  const [drawer, setDrawer] = React.useState(!!start.drawer)
  const [writer, setWriter] = React.useState<Writer | null>(null)
  const [look, setLook] = React.useState<Look>(start.look ?? {})
  const later = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(later.current), [])

  // a message goes by itself, once somebody is there to have read it
  React.useEffect(() => {
    if (!note || !live) return
    const timer = window.setTimeout(() => setNote(null), note.undo ? UNDO_MS : NOTE_MS)
    return () => window.clearTimeout(timer)
  }, [note, live])

  const boxOf = (at: Element | { x: number; y: number } | null): Box => {
    const frame = root.current?.getBoundingClientRect()
    if (!frame || !at) return { x: 0, y: 0, w: 0, h: 0 }
    const r = at instanceof Element ? at.getBoundingClientRect() : { left: at.x, top: at.y, width: 0, height: 0 }
    return { x: (r.left - frame.left) / scale, y: (r.top - frame.top) / scale, w: r.width / scale, h: r.height / scale }
  }
  const blur = () => {
    if (root.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur()
    setWriter(null)
  }
  const push: PhoneApi["push"] = (name, props) => {
    blur()
    setPages((p) => [...p, keep({ name, props })])
  }
  const pop = () => setPages((p) => p.slice(0, -1))
  const closeSheet = () => {
    blur()
    setSheet(null)
  }
  return {
    os,
    scale,
    live,
    root,
    tab,
    setTab: (to) => {
      setPages([])
      setTabState(to)
    },
    pages,
    push,
    pop,
    sheet,
    openSheet: (place) => {
      setTall(false)
      setSheet(keep(place))
    },
    closeSheet,
    tall,
    growSheet: () => setTall(true),
    covers,
    cover: (name, props) => {
      blur()
      setCovers((c) => [...c, keep({ name, props })])
    },
    uncover: () => setCovers((c) => c.slice(0, -1)),
    leaveFor: (name, props) => {
      if (!sheet) return push(name, props)
      closeSheet()
      later.current = window.setTimeout(() => push(name, props), SHEET_GONE_MS)
    },
    popover,
    menu: (at, items) => setPopover({ kind: "menu", at: boxOf(at), items }),
    ask: (at, q) => setPopover({ kind: "ask", at: boxOf(at), ...q }),
    closePopover: () => setPopover(null),
    note,
    say: (text, undo) => setNote({ id: next.current++, text, undo }),
    hush: () => setNote(null),
    drawer,
    setDrawer: (open) => {
      if (open) blur()
      setDrawer(open)
    },
    writer,
    setWriter,
    look,
    setLook,
    putAway: blur,
    back: () => {
      if (popover) setPopover(null)
      else if (writer) blur()
      else if (covers.length) setCovers((c) => c.slice(0, -1))
      else if (sheet) closeSheet()
      else if (pages.length) pop()
      else if (drawer) setDrawer(false)
      else if (tab !== firstTab) setTabState(firstTab)
      else return false
      return true
    },
  }
}

/** Something that happens by itself a moment later, but only once somebody is using the phone. */
export function useLater(run: (() => void) | null, ms: number) {
  const { live } = usePhone()
  const latest = React.useRef(run)
  latest.current = run
  const wanted = run !== null
  React.useEffect(() => {
    if (!wanted || !live) return
    const timer = window.setTimeout(() => latest.current?.(), ms)
    return () => window.clearTimeout(timer)
  }, [wanted, live, ms])
}
