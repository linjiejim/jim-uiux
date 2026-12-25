import * as React from "react"
import { Segmented } from "@/registry/jim/ui/segmented"
import { lang, t } from "./i18n"

const HEIGHT = 640

/**
 * A demo whose form follows the window's width, in a frame of that width (`?frame=…`, main.tsx),
 * scaled down to fit the page, with a switch between widths.
 */
export function WidthFrame({
  frame,
  title,
  widths,
  initial,
}: {
  frame: string
  title: string
  widths: { width: number; label: string }[]
  initial: number
}) {
  const [at, setAt] = React.useState(String(initial))
  const box = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState(0)
  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const width = Number(at)
  // + 2: the frame's border, outside its window
  const scale = room ? Math.min(1, room / (width + 2)) : 1
  return (
    <div className="flex flex-col gap-4">
      <Segmented
        aria-label={t("窗口宽度", "Window width")}
        value={at}
        onValueChange={setAt}
        className="self-start"
        options={widths.map((w) => ({ value: String(w.width), label: w.label }))}
      />
      <div ref={box} className="flex justify-center overflow-hidden" style={{ height: HEIGHT + 2 }}>
        {room > 0 && (
          <iframe
            // a new window per width: what is open to begin with depends on it
            key={at}
            title={title}
            src={`?frame=${frame}&lang=${lang}`}
            // box-content: the window inside is exactly `width` wide, the border sits outside it
            className="box-content shrink-0 origin-top rounded-lg border bg-background"
            style={{ width, height: HEIGHT / scale, transform: `scale(${scale})` }}
          />
        )}
      </div>
    </div>
  )
}
