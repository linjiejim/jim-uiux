"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"

// Radix throws when a Tooltip has no provider above it; this lets Tooltip bring its own.
const HasProvider = React.createContext(false)

/**
 * Put one at the app root so tooltips share one delay (moving between icon buttons shows the
 * next one at once). A Tooltip outside it still works: it brings its own provider.
 */
export function TooltipProvider({ delayDuration = 500, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <HasProvider.Provider value>
      <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={300} {...props} />
    </HasProvider.Provider>
  )
}

/**
 * In an open tip. Radix waits for the pointer's next move to see that it left; out of the window in one go (a control
 * by the window's edge) there is no next move, and the tip would stay until the pointer came back. So it's told.
 */
function GoneWithThePointer() {
  React.useEffect(() => {
    const root = document.documentElement
    let telling = 0
    const back = () => window.clearInterval(telling)
    const gone = () => {
      back()
      telling = window.setInterval(() => document.dispatchEvent(new PointerEvent("pointermove", { clientX: -1e5, clientY: -1e5 })), 50)
    }
    root.addEventListener("pointerleave", gone)
    root.addEventListener("pointerenter", back)
    return () => {
      back()
      root.removeEventListener("pointerleave", gone)
      root.removeEventListener("pointerenter", back)
    }
  }, [])
  return null
}

/**
 * Names an icon-only control or adds a short fact. Never the only place
 * for something the user must read, and never on touch-only paths.
 */
export function Tooltip({
  content,
  children,
  side = "top",
  collisionBoundary,
  ...props
}: Omit<React.ComponentProps<typeof TooltipPrimitive.Root>, "children"> & {
  content: React.ReactNode
  children: React.ReactNode
  side?: "top" | "right" | "bottom" | "left"
  /** Optional panel to stay inside. The portal still escapes clipping ancestors. */
  collisionBoundary?: React.ComponentProps<typeof TooltipPrimitive.Content>["collisionBoundary"]
}) {
  const hasProvider = React.useContext(HasProvider)
  // Radix flips left ↔ right. A full-width trigger may leave neither side
  // readable. Only observe an open sideways tip, and try above/below once per opening.
  const sideways = side === "left" || side === "right"
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const [vertical, setVertical] = React.useState(false)
  React.useLayoutEffect(() => {
    if (!node) {
      setVertical(false)
      return
    }
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (node.scrollWidth > node.clientWidth || (width < 6 * parseFloat(getComputedStyle(node).fontSize) && height > width)) {
        setVertical(true)
        observer.disconnect()
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [node])
  const tip = (
    <TooltipPrimitive.Root {...props}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          ref={sideways ? setNode : undefined}
          side={sideways && vertical ? "top" : side}
          sideOffset={6}
          collisionBoundary={collisionBoundary}
          collisionPadding={8}
          hideWhenDetached
          tabIndex={-1}
          className={cn(
            "z-(--z-overlay) rounded-sm bg-inverse px-2 py-1 text-caption text-inverse-foreground",
            "max-w-[min(var(--container-xs),var(--radix-tooltip-content-available-width,20rem))] max-h-(--radix-tooltip-content-available-height) overflow-y-auto wrap-anywhere",
            "data-[state=delayed-open]:animate-fade-in data-[state=instant-open]:animate-fade-in data-[state=closed]:animate-fade-out",
          )}
        >
          {content}
          <GoneWithThePointer />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
  return hasProvider ? tip : <TooltipProvider>{tip}</TooltipProvider>
}
