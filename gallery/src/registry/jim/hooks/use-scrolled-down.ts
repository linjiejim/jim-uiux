"use client"

import * as React from "react"

/**
 * True while the reader is scrolling down past the top of the page; false near the top and as soon
 * as they scroll up. A header that gives its row back to the text hides on it, and a TocBar takes
 * its place on the same value, so the two never show at once.
 *
 * For a page that scrolls the document. `after`: how far down before anything hides (100). Moves
 * under 8px don't count: a thumb resting on the screen isn't a change of mind.
 */
export function useScrolledDown(after = 100) {
  const [down, setDown] = React.useState(false)
  React.useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      // iOS reports a negative position while the page bounces at the top
      const y = Math.max(0, window.scrollY)
      if (y < after) {
        last = y
        setDown(false)
      } else if (Math.abs(y - last) >= STEP) {
        setDown(y > last)
        last = y
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [after])
  return down
}

const STEP = 8
