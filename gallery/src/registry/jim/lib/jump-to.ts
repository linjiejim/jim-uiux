import type { MouseEvent } from "react"

/**
 * onClick of a link to a place on the same page (`<a href="#id">`): glides there (at once under
 * reduced motion), puts the address in the URL bar, and moves focus so Tab carries on from there.
 *
 * Why not leave it to the browser or the router: a bare hash jump adds a history entry some routers
 * can't go back to (Next.js keeps the page and moves the URL), and a router's own link may do
 * nothing when the URL already ends in that hash, so a second press is dead. Smooth here only, not
 * `scroll-behavior: smooth` on <html>: an address opened with a hash has to land at once, or what
 * renders late above it moves the target while the page is still gliding.
 */
export function jumpTo(event: MouseEvent, id: string) {
  // a new tab or window is the browser's business
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = document.getElementById(id)
  if (!target) return
  event.preventDefault()

  const hash = `#${encodeURIComponent(id)}`
  if (window.location.hash !== hash) window.history.pushState(null, "", hash)
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  target.scrollIntoView({ behavior: still ? "auto" : "smooth" })
  target.tabIndex = -1
  target.focus({ preventScroll: true })
}
