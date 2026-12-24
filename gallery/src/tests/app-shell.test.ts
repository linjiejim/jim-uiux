/** AppShell: who scrolls, the full-width options, the held rail, actions, links in the drawer, NavItem links; server render. */
import { createElement as h } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AppShell, NavGroup, NavItem, isPlainLinkClick } from "@/registry/jim/ui/app-shell"
import { Page } from "@/registry/jim/ui/page"

type ShellProps = Parameters<typeof AppShell>[0]

function shell(props: Partial<ShellProps> = {}) {
  const sidebar = h(NavGroup, null, h(NavItem, { icon: null, label: "首页", href: "/" }))
  return renderToString(h(AppShell, { brand: "Acme", sidebar, children: h("p", null, "正文"), ...props }))
}

/** The root element's opening tag. */
const root = (html: string) => html.match(/^<div[^>]*>/)![0]

describe("app shell", () => {
  it("by default only the main area scrolls, in a frame the height of the window", () => {
    const html = shell()
    expect(root(html)).toContain('data-scroll="inside"')
    expect(root(html)).toContain('data-sidebar="open"')
    expect(root(html)).toMatch(/h-dvh overflow-hidden/)
    expect(html).toContain("<aside")
    expect(html).toContain("min-h-0 flex-1 overflow-y-auto")
  })

  it('scroll="document" lets the page scroll, with the sidebar and the phone bar pinned', () => {
    const html = shell({ scroll: "document" })
    expect(root(html)).toContain('data-scroll="document"')
    expect(root(html)).toContain("min-h-dvh")
    expect(root(html)).not.toContain("overflow-hidden")
    expect(html).toMatch(/<aside[^>]*sticky top-0 h-dvh/)
    expect(html).toMatch(/sticky top-0 z-\(--z-sticky\) bg-background/)
  })

  it("hidden folds the sidebar away entirely, and says so on the root", () => {
    const html = shell({ hidden: true })
    expect(html).not.toContain("<aside")
    expect(root(html)).toContain('data-sidebar="hidden"')
    // the phone bar and its menu button stay: the drawer still opens there
    expect(html).toContain('aria-label="打开菜单"')
  })

  it("rail holds the sidebar on its icon rail, and the button offers to unfold it", () => {
    const html = shell({ rail: true })
    expect(root(html)).toContain('data-sidebar="collapsed"')
    expect(html).toMatch(/<aside[^>]* w-14/)
    expect(html).toContain('aria-label="展开侧边栏"')
    // let go: back to what the user chose (unfolded, on a fresh profile)
    expect(root(shell({ rail: false }))).toContain('data-sidebar="open"')
    expect(shell()).toContain('aria-label="收起侧边栏"')
  })

  it("rail does nothing where the sidebar has no icon rail: with onCollapse, and when hidden", () => {
    const whole = shell({ rail: true, onCollapse: () => {} })
    expect(root(whole)).toContain('data-sidebar="open"')
    expect(whole).toMatch(/<aside[^>]* w-60/)
    const gone = shell({ rail: true, hidden: true })
    expect(root(gone)).toContain('data-sidebar="hidden"')
    expect(gone).not.toContain("<aside")
  })

  it("mobileBar={false} drops the phone bar, and nothing is pinned above the page", () => {
    const html = shell({ mobileBar: false })
    expect(html).not.toContain('aria-label="打开菜单"')
    expect(root(html)).toContain("[--shell-top:0px]")
    expect(root(shell())).toContain("[--shell-top:3rem]")
  })

  it("puts actions beside the brand in the sidebar and on the phone bar", () => {
    const html = shell({ actions: h("button", { "data-action": "theme" }, "主题") })
    expect(html.match(/data-action="theme"/g)).toHaveLength(2)
  })

  it("a NavItem that leaves the site opens a new tab without a referrer", () => {
    const out = renderToString(
      h(NavGroup, null, h(NavItem, { icon: null, label: "GitHub", href: "https://github.com", target: "_blank" }), h(NavItem, { icon: null, label: "首页", href: "/" })),
    )
    expect(out).toMatch(/<a href="https:\/\/github.com" target="_blank" rel="noreferrer"/)
    expect(out).toMatch(/<a href="\/"(?![^>]*target)(?![^>]*rel=)/)
  })

  it("closes the drawer for a plain click on any link, not for a new-tab click or a click elsewhere", () => {
    const onLink = { closest: (sel: string) => (sel === "a[href]" ? {} : null) }
    const offLink = { closest: () => null }
    const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }
    expect(isPlainLinkClick({ ...click, target: onLink as unknown as EventTarget })).toBe(true)
    expect(isPlainLinkClick({ ...click, target: offLink as unknown as EventTarget })).toBe(false)
    expect(isPlainLinkClick({ ...click, target: null })).toBe(false)
    expect(isPlainLinkClick({ ...click, metaKey: true, target: onLink as unknown as EventTarget })).toBe(false)
    expect(isPlainLinkClick({ ...click, ctrlKey: true, target: onLink as unknown as EventTarget })).toBe(false)
    expect(isPlainLinkClick({ ...click, shiftKey: true, target: onLink as unknown as EventTarget })).toBe(false)
    expect(isPlainLinkClick({ ...click, button: 1, target: onLink as unknown as EventTarget })).toBe(false)
  })

  it("tabs: phones get a bottom tab bar instead of the top bar, and the main area keeps room for it", () => {
    const tabs = [
      { key: "home", label: "首页", icon: null, href: "#/home", active: true },
      { key: "inbox", label: "收件箱", icon: null, href: "#/inbox", badge: h("span", { "data-badge": "" }, "3") },
    ]
    const html = shell({ tabs })
    expect(html).not.toContain('aria-label="打开菜单"')
    expect(root(html)).toContain('data-has-tabs="true"')
    expect(root(html)).toContain("[--shell-top:0px]")
    expect(root(html)).toContain("[--shell-bottom:calc(3.5rem+env(safe-area-inset-bottom,0px))] md:[--shell-bottom:0px]")
    expect(html).toContain("pb-(--shell-bottom)")
    expect(html).toMatch(/<nav data-shell-tabs="" aria-label="主导航" class="fixed inset-x-0 bottom-0 [^"]*md:hidden"/)
    expect(html).toMatch(/<a href="#\/home" aria-current="page"/)
    expect(html).toMatch(/<a href="#\/inbox"(?![^>]*aria-current)/)
    // the label comes before the badge, so the link reads 「收件箱 3」
    expect(html.indexOf("收件箱")).toBeLessThan(html.indexOf("data-badge"))
  })

  it("without tabs nothing is kept at the foot", () => {
    const html = shell()
    expect(root(html)).toContain("[--shell-bottom:0px]")
    expect(root(html)).not.toContain("data-has-tabs")
    expect(html).not.toContain("data-shell-tabs")
    expect(shell({ tabs: [] })).toContain('aria-label="打开菜单"')
  })

  it("Page fill keeps filling its box, and under a document-scrolling shell takes the viewport below what is pinned", () => {
    const html = renderToString(h(Page, { fill: true }, "表格"))
    expect(html).toContain("h-full")
    expect(html).toContain("group-data-[scroll=document]/shell:h-[calc(100dvh-var(--shell-top))]")
  })
})
