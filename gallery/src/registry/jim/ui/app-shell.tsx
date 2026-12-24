"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"
import { Menu, PanelLeft } from "@/registry/jim/lib/icons"
import { s } from "@/registry/jim/lib/strings"
import { IconButton } from "@/registry/jim/ui/button"
import { Tooltip } from "@/registry/jim/ui/tooltip"

/*
 * App shell: sidebar 240 (collapsible to 56, remembered, never changed by
 * resizing). Below md the sidebar becomes a drawer opened from a 48px top bar;
 * a plain click on any link in the drawer closes it at once (a NavItem or the
 * app's own router links), a new-tab click leaves it open.
 *
 * Who scrolls (`scroll`):
 *   inside    (default) an app-like frame: only the main area scrolls.
 *   document  pages that read like pages: the document scrolls, the sidebar and
 *             the phone bar stay put (sticky). On phones the address bar can
 *             fold away and a tap on the iOS status bar goes to the top; find in
 *             page and #anchors behave like any web page.
 * Either way --shell-top is the height pinned above the page (the 48px bar on
 * phones), for `Page fill` and for anchors (scroll-margin-top).
 *
 * Full-width pages: `hidden` folds the sidebar away entirely at md+ (no 56px
 * rail; the drawer still works) and `onCollapse` makes the sidebar's own button
 * do that instead of collapsing to the rail, so the two never mean different
 * things side by side. `mobileBar={false}` drops the phone bar for a page with
 * a bar of its own; open the drawer from there with `mobileOpen` /
 * `onMobileOpenChange`. `actions` puts small icon controls beside the brand.
 *
 * Making room: `rail` holds the sidebar on its 56px rail while something else
 * needs the width (a panel docked beside the page in a window under 1440,
 * patterns/layout.md). It doesn't touch what the user chose: let go, and their
 * own choice is back. If they unfold the sidebar meanwhile, `onRailExpand` is
 * called and the caller lets go; the sidebar never fights the hand on it.
 * The root carries data-sidebar="open|collapsed|hidden", data-scroll and the
 * group/shell class, for pages that adapt to the room they get.
 *
 * Phone tabs: with `tabs`, below md there is no top bar and no drawer but a
 * bottom tab bar, like an app's (nav[data-shell-tabs]). Its height, safe area
 * included, is --shell-bottom on the root (0 at md+ and without tabs): the main
 * area keeps that much room at its foot, and anything floating at the bottom
 * inside the shell sits above it. The root gets data-has-tabs. The bar doesn't
 * step aside for the on-screen keyboard by itself: the kit doesn't track the
 * keyboard, patterns/layout.md has the recipe (html[data-keyboard]).
 */
export interface ShellTab {
  key: string
  label: string
  icon: React.ReactNode
  href: string
  active?: boolean
  /** A count or dot over the icon. */
  badge?: React.ReactNode
  /** Gets the click, so the app's router can take it (preventDefault + navigate), like NavItem. */
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
}

const KEY = "sidebar:collapsed"

/** A plain left click on a link, not one that opens a new tab or window: the drawer closes for it. */
export function isPlainLinkClick(e: {
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
  target: EventTarget | null
}): boolean {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false
  const target = e.target as { closest?: (selector: string) => unknown } | null
  return Boolean(target?.closest?.("a[href]"))
}

const ShellCtx = React.createContext<{ collapsed: boolean; closeMobile: () => void }>({ collapsed: false, closeMobile: () => {} })

export function AppShell({
  sidebar,
  brand,
  actions,
  footer,
  children,
  hidden = false,
  mobileBar = true,
  mobileOpen: mobileOpenProp,
  onMobileOpenChange,
  onCollapse,
  rail = false,
  onRailExpand,
  scroll = "inside",
  tabs,
}: {
  sidebar: React.ReactNode
  brand: React.ReactNode
  /** Small icon controls (e.g. appearance) beside the brand: left of the collapse button, right end of the mobile top bar. Hidden while collapsed. */
  actions?: React.ReactNode
  /** Account, settings entry. Hidden while collapsed. */
  footer?: React.ReactNode
  children: React.ReactNode
  /** Fold the sidebar away entirely at md+ (no 56px rail): a page that needs the whole width. The drawer still works. */
  hidden?: boolean
  /** The 48px top bar below md. Off for a page that brings its own bar (and a way to open the drawer). */
  mobileBar?: boolean
  /** Control the drawer from outside (a toggle in the page's own bar). */
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
  /** The sidebar's own button folds it away (the caller sets `hidden`) instead of to the icon rail, which isn't used then. */
  onCollapse?: () => void
  /** Hold the sidebar on its icon rail, whatever the user last chose (not remembered): a docked panel needs the room. No effect with `onCollapse` or `hidden`. */
  rail?: boolean
  /** The user unfolded the sidebar while `rail` held it: stop holding (`rail={false}`), the room is theirs. */
  onRailExpand?: () => void
  /** Who scrolls: the document (pages that read like pages) or the main area inside a fixed frame (app-like). */
  scroll?: "document" | "inside"
  /** Phones get these as a bottom tab bar instead of the top bar and the drawer (2–5 places). */
  tabs?: ShellTab[]
}) {
  const phoneTabs = !!tabs?.length
  const doc = scroll === "document"
  const [railChoice, setCollapsed] = React.useState(() => typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1")
  const held = rail && !onCollapse
  const collapsed = (railChoice && !onCollapse) || held
  const [mobileOpenState, setMobileOpenState] = React.useState(false)
  const mobileOpen = mobileOpenProp ?? mobileOpenState
  const onChange = React.useRef(onMobileOpenChange)
  React.useEffect(() => {
    onChange.current = onMobileOpenChange
  })
  const setMobileOpen = React.useCallback((open: boolean) => {
    setMobileOpenState(open)
    onChange.current?.(open)
  }, [])
  // The drawer is CSS-hidden at md+, but a still-open modal would keep blocking the page.
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)")
    const on = () => mq.matches && setMobileOpen(false)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [setMobileOpen])
  // a link in the drawer (a NavItem, or the app's own router links) closes it at once; a new-tab click leaves it open
  const closeOnLink = (e: React.MouseEvent<HTMLElement>) => {
    if (isPlainLinkClick(e)) setMobileOpen(false)
  }
  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem(KEY, c ? "0" : "1")
      return !c
    })
  }
  // unfolding a held sidebar is a choice too: it stays unfolded once the caller lets go
  const unfoldHeld = () => {
    localStorage.setItem(KEY, "0")
    setCollapsed(false)
    onRailExpand?.()
  }
  return (
    <div
      className={cn(
        "group/shell flex",
        doc ? "min-h-dvh" : "h-dvh overflow-hidden",
        mobileBar && !phoneTabs ? "[--shell-top:3rem] md:[--shell-top:0px]" : "[--shell-top:0px]",
        phoneTabs ? "[--shell-bottom:calc(3.5rem+env(safe-area-inset-bottom,0px))] md:[--shell-bottom:0px]" : "[--shell-bottom:0px]",
      )}
      data-sidebar={hidden ? "hidden" : collapsed ? "collapsed" : "open"}
      data-scroll={scroll}
      data-has-tabs={phoneTabs || undefined}
    >
      <ShellCtx.Provider value={{ collapsed, closeMobile: () => {} }}>
        {!hidden && (
          <aside
            className={cn(
              "flex shrink-0 flex-col border-r bg-sunken transition-[width] duration-(--duration-base) ease-out max-md:hidden",
              collapsed ? "w-14" : "w-60",
              doc && "sticky top-0 h-dvh self-start",
            )}
          >
            <div className={cn("flex h-12 shrink-0 items-center gap-2 px-3", collapsed && "justify-center px-0")}>
              {!collapsed && <div className="min-w-0 flex-1 truncate">{brand}</div>}
              {!collapsed && actions}
              <IconButton label={collapsed ? s().expandSidebar : s().collapseSidebar} size="icon-sm" onClick={onCollapse ?? (held ? unfoldHeld : toggle)} className="text-muted-foreground">
                <PanelLeft />
              </IconButton>
            </div>
            <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">{sidebar}</nav>
            {footer && !collapsed && <div className="shrink-0 border-t p-2">{footer}</div>}
          </aside>
        )}
      </ShellCtx.Provider>

      <div className="flex min-w-0 flex-1 flex-col">
        {mobileBar && !phoneTabs && (
          <div className={cn("flex h-12 shrink-0 items-center gap-2 border-b px-2 md:hidden", doc && "sticky top-0 z-(--z-sticky) bg-background")}>
            <IconButton label={s().openMenu} onClick={() => setMobileOpen(true)}>
              <Menu />
            </IconButton>
            <div className="min-w-0 flex-1 truncate">{brand}</div>
            {actions}
          </div>
        )}
        <div className={cn(doc ? "flex-1" : "min-h-0 flex-1 overflow-y-auto", phoneTabs && "pb-(--shell-bottom)")}>{children}</div>
      </div>

      {phoneTabs && (
        <nav
          data-shell-tabs=""
          aria-label={s().mainNav}
          className="fixed inset-x-0 bottom-0 z-(--z-sticky) border-t bg-background/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur md:hidden"
        >
          <ul className="grid h-14 auto-cols-fr grid-flow-col">
            {tabs!.map((t) => (
              <li key={t.key}>
                {/* The label comes first in the DOM, so it is read first (“Inbox 3”); column-reverse shows it under the icon. */}
                <a
                  href={t.href}
                  aria-current={t.active ? "page" : undefined}
                  onClick={t.onClick}
                  className={cn(
                    "flex h-full flex-col-reverse items-center justify-center gap-0.5 text-caption text-muted-foreground transition-colors [&_svg]:size-5",
                    "focus-inset",
                    t.active && "font-medium text-foreground",
                  )}
                >
                  <span className="max-w-full truncate px-1">{t.label}</span>
                  <span className="relative">
                    {t.icon}
                    {t.badge && <span className="absolute -top-1.5 left-full -ml-2">{t.badge}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay data-slot="scrim" className="fixed inset-0 z-(--z-overlay) bg-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out md:hidden" />
          <DialogPrimitive.Content
            className={cn(
              "fixed inset-y-0 left-0 z-(--z-overlay) flex w-[min(80vw,300px)] flex-col bg-sunken shadow-overlay outline-none md:hidden",
              "data-[state=open]:animate-slide-in-left data-[state=closed]:animate-fade-out",
            )}
          >
            <DialogPrimitive.Title className="sr-only">{s().openMenu}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">{s().openMenu}</DialogPrimitive.Description>
            <div className="flex h-12 shrink-0 items-center px-4">{brand}</div>
            <ShellCtx.Provider value={{ collapsed: false, closeMobile: () => setMobileOpen(false) }}>
              <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-3" onClick={closeOnLink}>
                {sidebar}
              </nav>
            </ShellCtx.Provider>
            {footer && <div className="shrink-0 border-t p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">{footer}</div>}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  )
}

export function NavGroup({ label, children }: { label?: string; children: React.ReactNode }) {
  const { collapsed } = React.useContext(ShellCtx)
  return (
    <div className="mt-4 first:mt-1">
      {label && !collapsed && <div className="mb-1 px-2 text-caption font-medium text-faint-foreground">{label}</div>}
      <ul className="flex flex-col gap-px">{children}</ul>
    </div>
  )
}

/** Current item: fill + full-strength text. No bars, no accent colour. Collapsed: icon only, label as a tooltip on the right. */
export function NavItem({
  icon,
  label,
  active,
  href,
  target,
  onClick,
  trailing,
}: {
  icon: React.ReactNode
  label: string
  active?: boolean
  href?: string
  /** "_blank" for a link that leaves the site (rel="noreferrer" comes with it). */
  target?: string
  /** Gets the click, so a link can be routed by the app (preventDefault + navigate) and still open in a new tab. */
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
  trailing?: React.ReactNode
}) {
  const { collapsed, closeMobile } = React.useContext(ShellCtx)
  const cls = cn(
    // rows 1px apart in a scrolling sidebar: the ring goes inside
    "flex h-(--nav-item-h) w-full items-center gap-2 rounded-md px-2 text-body text-muted-foreground focus-inset",
    "transition-colors duration-(--duration-fast) hover:bg-accent hover:text-foreground [&_svg]:size-4",
    active && "bg-pressed font-medium text-foreground hover:bg-pressed",
    collapsed && "justify-center px-0",
  )
  const inner = (
    <>
      {icon}
      {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{label}</span>}
      {!collapsed && trailing}
    </>
  )
  const handle = (e: React.MouseEvent<HTMLElement>) => {
    onClick?.(e)
    closeMobile()
  }
  const el = href ? (
    <a href={href} target={target} rel={target === "_blank" ? "noreferrer" : undefined} aria-current={active ? "page" : undefined} onClick={handle} className={cls} aria-label={collapsed ? label : undefined}>
      {inner}
    </a>
  ) : (
    <button type="button" aria-current={active ? "page" : undefined} onClick={handle} className={cls} aria-label={collapsed ? label : undefined}>
      {inner}
    </button>
  )
  return (
    <li>
      {collapsed ? (
        <Tooltip content={label} side="right" delayDuration={0}>
          {el}
        </Tooltip>
      ) : (
        el
      )}
    </li>
  )
}
