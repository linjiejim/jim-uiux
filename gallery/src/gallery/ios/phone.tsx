import * as React from "react"
import { cn } from "@/lib/utils"
import "./ios.css"

/*
 * An iPhone drawn in HTML, for the iOS pages: 390 points wide, scaled down to sit beside its
 * neighbours. A drawing, not an app: one image to a screen reader, and nothing in it takes focus.
 */

const WIDTH = 390
const FULL = 720

export function Phone({
  label,
  caption,
  height = FULL,
  cut,
  dark,
  skin,
  scale = 0.72,
  className,
  children,
}: {
  /** What the picture shows, for whoever can't see it. */
  label: string
  /** The line under it. */
  caption?: React.ReactNode
  /** In points. Shorter than a phone: say which end is cut off. */
  height?: number
  cut?: "top" | "bottom"
  /** Dark whatever the page is. */
  dark?: boolean
  /** One of the example skins, on this phone alone. */
  skin?: string
  scale?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className="flex min-w-0 flex-col items-center gap-3">
      <div role="img" aria-label={label} data-theme={skin} style={{ zoom: scale }} className="max-w-full">
        <div
          aria-hidden
          inert
          style={{ width: WIDTH, height }}
          className={cn(
            "ios relative isolate flex max-w-full flex-col overflow-hidden border-[1.5px] border-input bg-background text-foreground select-none",
            dark && "dark",
            cut === "top" ? "rounded-b-[52px] border-t-0" : cut === "bottom" ? "rounded-t-[52px] border-b-0" : "rounded-[52px]",
            className,
          )}
        >
          {children}
          {cut !== "top" && <StatusBar />}
          {cut !== "bottom" && <span className="absolute bottom-2 left-1/2 z-[9] h-[5px] w-[136px] -translate-x-1/2 rounded-full bg-foreground" />}
        </div>
      </div>
      {caption && <figcaption className="max-w-[17rem] text-center text-small text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}

/** The caption of a phone that isn't forced dark: light, unless the page itself is dark. */
export const AsPage = ({ light, dark }: { light: string; dark: string }) => (
  <>
    <span className="dark:hidden">{light}</span>
    <span className="hidden dark:inline">{dark}</span>
  </>
)

/** Phones side by side; `shot` names the picture scripts/ios-shots.mjs takes of them for the docs. */
export function Phones({ shot, children }: { shot: string; children: React.ReactNode }) {
  return (
    <div data-shot={shot} className="flex flex-wrap items-start justify-center gap-x-8 gap-y-8 p-2 max-sm:gap-x-0">
      {children}
    </div>
  )
}

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-[9] flex h-[54px] items-center justify-between px-9 pt-2">
      <span className="ios-headline w-14 text-center">9:41</span>
      <span className="h-[34px] w-[118px] rounded-full ios-island" />
      <svg viewBox="0 0 66 14" className="h-[13px] w-[62px] fill-current">
        <rect x="0" y="8" width="3.2" height="5" rx="1" />
        <rect x="4.8" y="5.6" width="3.2" height="7.4" rx="1" />
        <rect x="9.6" y="3" width="3.2" height="10" rx="1" />
        <rect x="14.4" y="0.4" width="3.2" height="12.6" rx="1" />
        <path d="M30 3.2c2.3 0 4.4.9 6 2.4l1.3-1.4A10.7 10.7 0 0 0 30 1.2c-2.8 0-5.4 1.1-7.3 3L24 5.6a8.700 8.700 0 0 1 6-2.400Zm0 3.900c1.300 0 2.400.500 3.300 1.300l1.300-1.400A6.700 6.700 0 0 0 30 5.100c-1.800 0-3.400.700-4.600 1.900l1.300 1.400c.900-.800 2-1.300 3.300-1.300Zm0 3.700L32 13l-2-.100L28 13l2-2.200Z" />
        <rect x="42.500" y="1" width="20" height="11.500" rx="3.500" fill="none" stroke="currentColor" opacity=".5" />
        <rect x="44" y="2.500" width="17" height="8.500" rx="2.200" />
        <rect x="63.500" y="5" width="1.800" height="3.600" rx=".9" opacity=".5" />
      </svg>
    </div>
  )
}

/** A round glass button of the control layer: 44 to touch. */
export function Glass({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("ios-glass relative grid size-11 shrink-0 place-items-center rounded-full [&_svg]:size-5", className)}>{children}</span>
}

/** The count on a corner. */
export function Count({ n, className }: { n?: number; className?: string }) {
  return (
    <span className={cn("absolute -top-1 -right-1 grid min-w-[18px] place-items-center rounded-full bg-primary px-1 text-primary-foreground ios-caption font-medium", !n && "size-2.5 min-w-0 bg-destructive px-0", className)}>
      {n}
    </span>
  )
}

/** A page's own top: the title or the way back, and at most two or three round buttons. It stays put. */
export function TopBar({ back, title, note, actions, large }: { back?: React.ReactNode; title?: React.ReactNode; note?: React.ReactNode; actions?: React.ReactNode; large?: boolean }) {
  return (
    <div className="absolute inset-x-0 top-0 z-[5]">
      <div className="ios-fade-top absolute inset-x-0 top-0 h-[132px]" />
      <div className="relative flex h-[106px] items-end gap-2.5 px-4 pb-2">
        {back}
        <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2">
          <span className={cn("truncate", large ? "ios-title2" : "ios-headline")}>{title}</span>
          {note}
        </div>
        {actions}
      </div>
    </div>
  )
}

export function TabBar({ items, active }: { items: { icon: React.ReactNode; label: string; count?: number }[]; active: number }) {
  return (
    <div className="ios-glass absolute inset-x-[22px] bottom-[22px] z-[6] flex h-[62px] items-stretch rounded-full p-1">
      {items.map((it, i) => (
        <span key={it.label} className={cn("relative flex flex-1 flex-col items-center justify-center gap-1 rounded-full [&_svg]:size-6", i === active ? "bg-muted" : "text-muted-foreground")}>
          {it.icon}
          <span className="ios-tab">{it.label}</span>
          {it.count ? <Count n={it.count} className="top-1 right-4" /> : null}
        </span>
      ))}
    </div>
  )
}

/**
 * A system sheet over the page. `at`: how much of the screen it takes. Short of full it floats a
 * little off the edges, as iOS 26 draws it; full, it meets them.
 */
export function Sheet({ at, title, actions, plain, children }: { at: number; title?: React.ReactNode; actions?: React.ReactNode; plain?: boolean; children: React.ReactNode }) {
  const full = at > 0.9
  return (
    <>
      <div className="absolute inset-0 z-[7] bg-scrim" />
      <div
        style={{ height: `${at * 100}%` }}
        className={cn("absolute z-[8] flex flex-col overflow-hidden", plain ? "bg-background" : "bg-popover", full ? "inset-x-0 bottom-0 rounded-t-[38px]" : "inset-x-1.5 bottom-1.5 rounded-[40px]")}
      >
        <span className="absolute top-1.5 left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-input" />
        {title && (
          <div className="flex items-center gap-2.5 px-4 pt-5 pb-2">
            <span className="ios-title3 min-w-0 flex-1 truncate">{title}</span>
            {actions}
          </div>
        )}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </>
  )
}

const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]

/** The system keyboard, near enough to show how much of the screen is left. */
export function Keyboard({ returnKey }: { returnKey: string }) {
  const key = "grid h-[43px] place-items-center rounded-[8px] bg-background ios-title3 font-normal"
  return (
    <div className="relative flex h-[290px] shrink-0 flex-col gap-[11px] rounded-t-[26px] bg-muted px-1.5 pt-3">
      {KEYS.map((row, i) => (
        <div key={row} className={cn("flex justify-center gap-1.5", i === 1 && "px-[18px]", i === 2 && "px-[54px]")}>
          {row.split("").map((k) => (
            <span key={k} className={cn(key, "min-w-0 flex-1 font-normal")}>
              {k}
            </span>
          ))}
        </div>
      ))}
      <div className="flex gap-1.5">
        <span className={cn(key, "ios-sub w-[92px]")}>123</span>
        <span className={cn(key, "flex-1")} />
        <span className={cn(key, "ios-sub w-[92px]")}>{returnKey}</span>
      </div>
    </div>
  )
}
