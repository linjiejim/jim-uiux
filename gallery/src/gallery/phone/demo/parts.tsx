import * as React from "react"
import { ArrowUp, FileText, Plus, Square, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { t } from "../../i18n"
import { Press, TextBox, useMetrics } from "../controls"
import { usePhone } from "../engine"
import type { Tray } from "./store"

/* Small things the demo app's pages share. */

export type PictureName = "sea" | "hill" | "camp" | "town" | "dusk"
export const PICTURE_NAMES = (): Record<PictureName, string> => ({
  sea: t("海边", "The sea"),
  hill: t("山坡", "Hills"),
  camp: t("营地", "A camp"),
  town: t("老城", "The old town"),
  dusk: t("日落", "Sunset"),
})

const v = (name: string) => ({ fill: `var(--cat-${name})` })

/** A made-up picture: flat shapes in the categorical colours, so no photo is needed. */
export function Picture({ of, className, style }: { of: PictureName; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden className={cn("block shrink-0 overflow-hidden rounded-[14px] border-[0.5px]", className)} style={style}>
      <rect width="120" height="120" style={v(of === "dusk" ? "orange-subtle" : of === "town" ? "amber-subtle" : "blue-subtle")} />
      {of === "sea" && (
        <>
          <circle cx="86" cy="46" r="10" style={v("amber")} />
          <path d="M0 62h120v58H0z" style={v("teal")} />
          <path d="M0 96q30-14 60 0t60 0v24H0z" style={v("amber-subtle")} />
        </>
      )}
      {of === "dusk" && (
        <>
          <circle cx="60" cy="64" r="20" style={v("orange")} />
          <path d="M0 66h120v54H0z" style={v("purple")} />
          <path d="M44 78h32M50 88h20M55 98h10" stroke="var(--cat-orange-subtle)" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {of === "hill" && (
        <>
          <path d="M-10 120 40 40l36 56 16-22 40 46z" style={v("green")} />
          <path d="M-10 120q60-46 140 0z" style={v("teal")} />
        </>
      )}
      {of === "camp" && (
        <>
          <path d="M0 82h120v38H0z" style={v("green")} />
          <path d="m60 36 38 58H22z" style={v("orange")} />
          <path d="m60 58 14 36H46z" style={v("orange-subtle")} />
        </>
      )}
      {of === "town" && (
        <>
          <path d="M8 120V58h28v62zM84 120V50h28v70z" style={v("gray")} />
          <path d="M36 120V34l24-16 24 16v86z" style={v("red")} />
          <path d="M52 120V92a8 8 0 0 1 16 0v28z" style={v("amber-subtle")} />
        </>
      )}
    </svg>
  )
}

/** A picture to press: it opens large. */
export function Shot({ of, onOpen, style, className }: { of: PictureName; onOpen: () => void; style?: React.CSSProperties; className?: string }) {
  return (
    <Press onPress={onOpen} aria-label={t(`看大图：${PICTURE_NAMES()[of]}`, `Open: ${PICTURE_NAMES()[of]}`)} style={style} className={cn("block shrink-0 overflow-hidden rounded-[14px]", className)}>
      <Picture of={of} className="size-full rounded-[inherit]" />
    </Press>
  )
}

export const Spinner = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" aria-hidden className={cn("size-5 shrink-0 text-muted-foreground motion-safe:animate-spin", className)}>
    {Array.from({ length: 8 }, (_, i) => (
      <rect key={i} x="9.100" y="1.500" width="1.800" height="5" rx=".9" fill="currentColor" opacity={0.25 + i * 0.1} transform={`rotate(${i * 45} 10 10)`} />
    ))}
  </svg>
)

export const Bullets = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="flex flex-col gap-1.5">
    {items.map((x, i) => (
      <li key={i} className="flex gap-2.5">
        <span className="mt-[10px] size-[5px] shrink-0 rounded-full bg-muted-foreground" />
        <span>{x}</span>
      </li>
    ))}
  </ul>
)

/** A framed card: only what waits for the person, or numbers the app drew itself. */
export const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("flex w-full flex-col gap-2 rounded-[20px] border p-3.5", className)}>{children}</div>

/** Nothing here, or it didn't load: said in the middle of the page, with what to do. */
export const Center = ({ icon, title, body, children }: { icon: React.ReactNode; title: string; body: string; children?: React.ReactNode }) => (
  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-8 pt-12 text-center">
    <span className="mb-1 text-faint-foreground [&_svg]:size-9">{icon}</span>
    <span className="ph-head">{title}</span>
    <span className="ph-sub mb-2 text-muted-foreground">{body}</span>
    {children}
  </div>
)

/* ---------- the message box ---------- */

export function Composer({ value, onChange, onSend, onStop, busy, about, onDropAbout, quote, onDropQuote, tray, onDrop, onAttach, ready, shown, box, attach, floating = true, onHeight }: {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  onStop: () => void
  busy: boolean
  about?: string
  onDropAbout?: () => void
  quote?: string
  onDropQuote?: () => void
  tray: Tray[]
  onDrop: (id: number) => void
  onAttach: (at: Element) => void
  ready: string[]
  shown?: boolean
  box?: React.Ref<HTMLElement>
  attach?: React.Ref<HTMLButtonElement>
  /** Over the thread, or in the flow of the page. */
  floating?: boolean
  onHeight?: (h: number) => void
}) {
  const own = React.useRef<HTMLDivElement>(null)
  const tell = React.useRef(onHeight)
  tell.current = onHeight
  React.useLayoutEffect(() => {
    const el = own.current
    if (!el) return
    const seen = new ResizeObserver(() => tell.current?.(el.offsetHeight))
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  const phone = usePhone()
  const m = useMetrics()
  const ios = phone.os === "ios"
  const bad = tray.some((f) => f.state === "bad")
  const able = !busy && (value.trim() !== "" || tray.length > 0) && !tray.some((f) => f.state)
  const up = phone.writer !== null
  return (
    <div ref={own} className={cn("ph-on-kb flex shrink-0 flex-col", floating && "absolute inset-x-0")} style={floating ? { bottom: "var(--kb)" } : undefined}>
      <div className="ph-on-kb relative flex flex-col gap-2 px-3 pt-3" style={{ paddingBottom: up ? 8 : m.home + (ios ? 0 : 8) }}>
        <div className={cn("pointer-events-none absolute inset-x-0 bottom-0", ios ? "ph-fade-bottom top-[-18px]" : "top-0 bg-background")} />
        {(about || quote || tray.length > 0) && (
          <div className="relative flex flex-col gap-2 px-1">
            {quote && (
              <div className="flex items-center gap-2.5 overflow-hidden rounded-[10px] bg-muted">
                <span className="w-[3px] self-stretch bg-input" />
                <span className="flex min-w-0 flex-1 flex-col py-1.5">
                  <span className="ph-caption font-medium text-muted-foreground">{t("回复助手", "Replying to Assistant")}</span>
                  <span className="ph-foot truncate text-muted-foreground">{quote}</span>
                </span>
                <Press aria-label={t("不引用了", "Drop the quote")} onPress={onDropQuote} className="grid size-11 place-items-center rounded-full text-muted-foreground">
                  <X className="size-4" />
                </Press>
              </div>
            )}
            {about && (
              <span className="ph-foot flex max-w-full items-center self-start rounded-full bg-muted pl-3 text-muted-foreground">
                <span className="truncate">{t(`关于：${about}`, `About: ${about}`)}</span>
                <Press aria-label={t("不带上这个", "Don't carry this")} onPress={onDropAbout} className="grid size-9 place-items-center rounded-full">
                  <X className="size-3.5" />
                </Press>
              </span>
            )}
            {tray.length > 0 && (
              <div className="flex gap-3 pt-1.5">
                {tray.map((f) => (
                  <TrayItem key={f.id} f={f} onDrop={() => onDrop(f.id)} />
                ))}
              </div>
            )}
            {bad && <span className="ph-foot text-destructive">{t("有文件没传上去，去掉它再发", "One file didn't upload. Remove it to send")}</span>}
          </div>
        )}
        <div className={cn("relative flex items-end gap-1 rounded-[26px] p-1.5", ios ? "ph-raised" : "bg-muted")}>
          <Press ref={attach} aria-label={t("添加", "Add")} onPress={(e) => onAttach(e.currentTarget)} className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground">
            <Plus className="size-6" />
          </Press>
          <TextBox many value={value} onChange={onChange} placeholder={t("问点什么…", "Ask anything…")} label={t("给助手发消息", "Message the assistant")} ready={ready} shown={shown} ref={box} />
          <Press aria-label={busy ? t("停下", "Stop") : t("发送", "Send")} disabled={!busy && !able} onPress={busy ? onStop : onSend} className={cn("grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-100", able || busy ? "bg-primary text-primary-foreground" : "bg-muted text-faint-foreground", !ios && !able && !busy && "bg-input")}>
            {busy ? <Square className="size-3.5 fill-current" /> : <ArrowUp className="size-5" />}
          </Press>
        </div>
      </div>
    </div>
  )
}

function TrayItem({ f, onDrop }: { f: Tray; onDrop: () => void }) {
  const name = f.name ?? PICTURE_NAMES()[f.of!]
  return (
    <span className="relative">
      {f.of ? (
        <Picture of={f.of} className={cn("size-[60px] rounded-[10px]", f.state === "bad" && "border-2 border-destructive")} />
      ) : (
        <span className={cn("ph-caption flex h-[60px] w-[150px] items-center gap-2 rounded-[10px] border px-2.5", f.state === "bad" && "border-2 border-destructive")}>
          <FileText className="size-5 shrink-0 text-muted-foreground" />
          <span className="line-clamp-2 break-all">{f.name}</span>
        </span>
      )}
      {f.state === "up" && (
        <span className="absolute inset-0 grid place-items-center rounded-[10px] bg-scrim text-popover">
          <Spinner className="text-current" />
        </span>
      )}
      <Press aria-label={t(`去掉${name}`, `Remove ${name}`)} onPress={onDrop} className="absolute -top-3.5 -right-3.5 grid size-9 place-items-center rounded-full">
        <span className="grid size-5 place-items-center rounded-full bg-inverse text-inverse-foreground">
          <X className="size-3" strokeWidth={2.500} />
        </span>
      </Press>
    </span>
  )
}
