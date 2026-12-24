"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDown, ListTree } from "@/registry/jim/lib/icons"
import { jumpTo } from "@/registry/jim/lib/jump-to"
import { s } from "@/registry/jim/lib/strings"
import { Button } from "@/registry/jim/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/jim/ui/popover"

/*
 * Contents of a long page: one list of its headings, in three places.
 *   TocAside   a sticky column beside the text, where there is room
 *   TocButton  narrower: behind one quiet button at the end of the page's meta row
 *   TocBar     phones, on a site whose header hides while reading: the page's title takes the
 *              header's place, and pressing it opens the list
 * Which one, and at what width: references/patterns/page-layouts.md「长文 + 目录」.
 *
 * Entries are links, so a section's address lands in the URL bar and can be shared, opened in a
 * new tab or reached with Back (lib/jump-to.ts). Headings need `scroll-margin-top` to clear what
 * is pinned over the page; `.article` (theme/article.css) sets it from --shell-top.
 */

export type TocItem = {
  /** The heading's id. */
  id: string
  text: string
  /** 3 indents the entry one step. Usually only level 2 is listed. */
  level?: 2 | 3
}

/** The last heading at or above `line`, given each heading's distance from the top of the window. */
export function currentHeading(tops: { id: string; top: number }[], line: number) {
  let current: string | undefined
  for (const { id, top } of tops) {
    if (top > line) break
    current = id
  }
  return current
}

/**
 * The section being read. Measured on scroll rather than observed: a section longer than the
 * window has no heading in view, and it is still the one being read. `line` is how far down the
 * window a heading counts as passed; keep it a little under where a jump leaves one.
 */
export function useActiveHeading(items: TocItem[], line = 120) {
  const [active, setActive] = React.useState<string>()
  React.useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const tops = items.flatMap(({ id }) => {
        const el = document.getElementById(id)
        return el ? [{ id, top: el.getBoundingClientRect().top }] : []
      })
      setActive(currentHeading(tops, line))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    onScroll()
    // capture: an app shell scrolls its main area, not the document, and scroll events don't bubble
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("scroll", onScroll, { capture: true })
    }
  }, [items, line])
  return active
}

type ListProps = {
  items: TocItem[]
  /** From useActiveHeading. */
  active?: string
  /** Runs on every press, before the jump. preventDefault() to do the jump yourself. */
  onPick?: (item: TocItem, event: React.MouseEvent) => void
}

export function TocList({ items, active, onPick, className }: ListProps & { className?: string }) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${encodeURIComponent(item.id)}`}
            aria-current={active === item.id ? "location" : undefined}
            onClick={(e) => {
              onPick?.(item, e)
              jumpTo(e, item.id)
            }}
            className={cn(
              "flex items-center rounded-sm px-2 py-1 text-small transition-colors focus-inset pointer-coarse:min-h-11",
              item.level === 3 && "pl-5",
              active === item.id ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** The column beside the text. Shows nothing for a page with fewer than two headings: leave it out of the row then. */
export function TocAside({ className, label = s().contents, ...list }: ListProps & { label?: string; className?: string }) {
  if (list.items.length < 2) return null
  return (
    <nav
      aria-label={label}
      className={cn("sticky top-(--shell-top) max-h-[calc(100dvh-var(--shell-top,0px))] w-56 shrink-0 self-start overflow-y-auto px-2 py-(--space-page)", className)}
    >
      <p className="mb-1 px-2 text-small font-medium">{label}</p>
      <TocList {...list} />
    </nav>
  )
}

export function TocButton({ className, label = s().contents, onPick, ...list }: ListProps & { label?: string; className?: string }) {
  const [open, setOpen] = React.useState(false)
  const picked = React.useRef(false)
  if (list.items.length < 2) return null
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className={cn("text-muted-foreground", className)}>
          <ListTree />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={label}
        className="w-64 p-2"
        // after a pick the focus belongs to the section; back on the button it would scroll the page up again
        onCloseAutoFocus={(e) => {
          if (picked.current) e.preventDefault()
          picked.current = false
        }}
      >
        <TocList
          {...list}
          onPick={(item, e) => {
            onPick?.(item, e)
            picked.current = true
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

/**
 * The page's title where the site header was, while the reader scrolls down (`shown`, from
 * useScrolledDown). Off screen it is inert, so Tab never lands on it. Same height as the header it
 * replaces: --shell-top.
 */
export function TocBar({
  title,
  shown,
  label = s().contents,
  onPick,
  className,
  ...list
}: ListProps & { title: string; shown: boolean; label?: string; className?: string }) {
  const [wanted, setOpen] = React.useState(false)
  const open = shown && wanted
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const button = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const row = "flex h-(--shell-top) min-h-11 w-full items-center gap-2 border-b px-4"
  const heading = <span className="min-w-0 flex-1 truncate text-body font-medium">{title}</span>
  return (
    <div
      ref={root}
      inert={!shown}
      className={cn(
        "fixed inset-x-0 top-0 z-(--z-float) bg-background transition-transform duration-(--duration-slow) ease-out motion-reduce:transition-none",
        !shown && "-translate-y-full",
        className,
      )}
    >
      {list.items.length < 2 ? (
        <div className={row}>{heading}</div>
      ) : (
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => setOpen((o) => !o)}
          className={cn(row, "text-left focus-inset")}
        >
          {heading}
          <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>
      )}
      {open && (
        <nav
          id={id}
          aria-label={label}
          className="max-h-[60dvh] animate-drop-in overflow-y-auto overscroll-contain border-b px-2 py-2"
        >
          <TocList
            {...list}
            onPick={(item, e) => {
              onPick?.(item, e)
              setOpen(false)
            }}
          />
        </nav>
      )}
    </div>
  )
}
