import * as React from "react"
import { ArrowUp, Check, FileText, Paperclip, Plus, Square, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { t } from "../i18n"

/* What the iOS mock-ups are made of. Sizes are points, as a native app would write them. */

export const PLACE = { sea: "sea", hill: "hill", camp: "camp", town: "town", dusk: "dusk" } as const
type Place = keyof typeof PLACE

const v = (name: string) => ({ fill: `var(--cat-${name})` })

/** A made-up picture: flat shapes in the categorical colours, so no photo is needed. */
export function Picture({ of, className, style }: { of: Place; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" className={cn("block shrink-0 overflow-hidden rounded-[14px] border-[0.5px]", className)} style={style}>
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

/* ---------- the conversation ---------- */

export function Thread({ top = 112, bottom = 104, className, children }: { top?: number; bottom?: number; className?: string; children: React.ReactNode }) {
  return (
    <div style={{ paddingTop: top, paddingBottom: bottom }} className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-4", className)}>
      {children}
    </div>
  )
}

export const Day = ({ children }: { children: React.ReactNode }) => <span className="ios-caption self-center font-medium text-faint-foreground">{children}</span>

/** Their own words: a quiet bubble on the right. */
export function Mine({ children, over, under, sending }: { children?: React.ReactNode; over?: React.ReactNode; under?: React.ReactNode; sending?: boolean }) {
  return (
    <div className="flex max-w-[84%] flex-col items-end gap-1 self-end">
      {over}
      {children && <div className={cn("ios-body rounded-[20px] bg-muted px-3.5 py-2", sending && "opacity-60")}>{children}</div>}
      {under && <span className="ios-caption flex items-center gap-1 text-faint-foreground">{under}</span>}
    </div>
  )
}

/** The answer: text across the column, no bubble around it. */
export const Answer = ({ children }: { children: React.ReactNode }) => <div className="ios-body flex flex-col gap-2.5">{children}</div>

export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((x, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-[10px] size-[5px] shrink-0 rounded-full bg-muted-foreground" />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  )
}

export const Spinner = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0 text-muted-foreground", className)}>
    {Array.from({ length: 8 }, (_, i) => (
      <rect key={i} x="9.100" y="1.500" width="1.800" height="5" rx=".9" fill="currentColor" opacity={0.25 + i * 0.1} transform={`rotate(${i * 45} 10 10)`} />
    ))}
  </svg>
)

/** All there is to see until the answer is there, whole. */
export const Waiting = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-2 text-muted-foreground">
    <Spinner />
    <span className="ios-sub truncate">{children}</span>
  </div>
)

/** A framed card: only what waits for the person, or numbers the app drew itself. */
export function Card({ kind, done, children, className }: { kind?: React.ReactNode; done?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-[20px] border p-3.5", className)}>
      {kind && (
        <div className="ios-foot flex items-center justify-between text-muted-foreground">
          <span className="font-medium">{kind}</span>
          {done}
        </div>
      )}
      {children}
    </div>
  )
}

export const PlainButton = ({ children, primary, small, className }: { children: React.ReactNode; primary?: boolean; small?: boolean; className?: string }) => (
  <span className={cn("ios-headline grid place-items-center rounded-full px-4", small ? "ios-sub h-9 font-medium" : "h-12", primary ? "bg-primary text-primary-foreground" : "bg-muted", className)}>{children}</span>
)

export const Decide = ({ no, yes }: { no: string; yes: string }) => (
  <div className="mt-1 flex gap-2">
    <PlainButton className="flex-1">{no}</PlainButton>
    <PlainButton primary className="flex-[1.4]">
      {yes}
    </PlainButton>
  </div>
)

/* ---------- the message box ---------- */

export type Tray = { name?: string; of?: Place; state?: "up" | "bad" }

/** 「关于：…」 with a way to drop it. */
export const About = ({ children, end }: { children: React.ReactNode; end?: boolean }) => (
  <span className={cn("ios-foot flex max-w-full items-center gap-1.5 text-muted-foreground", end ? "self-end" : "self-start rounded-full bg-muted py-1 pr-2 pl-3")}>
    <span className="truncate">{children}</span>
    {!end && <X className="size-3.5 shrink-0" />}
  </span>
)

export function Composer({
  value,
  about,
  quote,
  tray,
  note,
  busy,
  keyboard,
  floating = true,
}: {
  value?: React.ReactNode
  about?: React.ReactNode
  quote?: { who: string; text: string }
  tray?: Tray[]
  note?: React.ReactNode
  busy?: boolean
  /** The keyboard is up: no home bar to clear. */
  keyboard?: React.ReactNode
  /** Over the thread, or in the flow of the page. */
  floating?: boolean
}) {
  const ready = !!value && !busy && !tray?.some((f) => f.state)
  return (
    <div className={cn("z-[5] flex shrink-0 flex-col", floating && "absolute inset-x-0 bottom-0")}>
      <div className={cn("relative flex flex-col gap-2 px-3 pt-3", keyboard ? "pb-2" : "pb-[34px]")}>
        <div className="ios-fade-bottom absolute inset-x-0 top-[-18px] bottom-0" />
        {(about || quote || tray || note) && (
          <div className="relative flex flex-col gap-2 px-1">
            {quote && (
              <div className="flex items-center gap-2.5 overflow-hidden rounded-[10px] bg-muted pr-3">
                <span className="w-[3px] self-stretch bg-input" />
                <span className="flex min-w-0 flex-1 flex-col py-1.5">
                  <span className="ios-caption font-medium text-muted-foreground">{quote.who}</span>
                  <span className="ios-foot truncate text-muted-foreground">{quote.text}</span>
                </span>
                <X className="size-4 shrink-0 text-muted-foreground" />
              </div>
            )}
            {about && <About>{about}</About>}
            {tray && (
              <div className="flex gap-2.5 pt-1.5">
                {tray.map((f, i) => (
                  <TrayItem key={i} f={f} />
                ))}
              </div>
            )}
            {note && <span className="ios-foot text-destructive">{note}</span>}
          </div>
        )}
        <div className="ios-glass relative flex items-end gap-1 rounded-[26px] p-1.5">
          <span className="grid size-10 shrink-0 place-items-center text-muted-foreground">
            <Plus className="size-6" />
          </span>
          <span className={cn("ios-body min-w-0 flex-1 py-[7.5px]", !value && "truncate text-faint-foreground")}>{value ?? t("问点什么…", "Ask anything…")}</span>
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", ready || busy ? "bg-primary text-primary-foreground" : "bg-muted text-faint-foreground")}>
            {busy ? <Square className="size-3.5 fill-current" /> : <ArrowUp className="size-5" />}
          </span>
        </div>
      </div>
      {keyboard}
    </div>
  )
}

function TrayItem({ f }: { f: Tray }) {
  return (
    <span className="relative">
      {f.of ? (
        <Picture of={f.of} className={cn("size-[60px] rounded-[10px]", f.state === "bad" && "border-2 border-destructive")} />
      ) : (
        <span className={cn("ios-caption flex h-[60px] w-[132px] items-center gap-2 rounded-[10px] border px-2.5", f.state === "bad" && "border-2 border-destructive")}>
          <FileText className="size-5 shrink-0 text-muted-foreground" />
          <span className="line-clamp-2 break-all">{f.name}</span>
        </span>
      )}
      {f.state === "up" && (
        <span className="absolute inset-0 grid place-items-center rounded-[10px] bg-scrim text-popover">
          <Spinner className="text-current" />
        </span>
      )}
      <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-inverse text-inverse-foreground">
        <X className="size-3" strokeWidth={2.500} />
      </span>
    </span>
  )
}

export function FileCard({ name, meta }: { name: string; meta: string }) {
  return (
    <div className="flex items-center gap-3 rounded-[14px] border p-3">
      <Paperclip className="size-5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="ios-sub truncate font-medium">{name}</span>
        <span className="ios-caption text-muted-foreground">{meta}</span>
      </span>
    </div>
  )
}

/* ---------- lists ---------- */

export function ListRow({ icon, title, sub, end, last, strong, quiet, className }: { icon?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; end?: React.ReactNode; last?: boolean; strong?: boolean; quiet?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 pl-4", className)}>
      {icon && <span className="grid w-7 shrink-0 place-items-center text-muted-foreground [&_svg]:size-[22px]">{icon}</span>}
      {/* the line starts where the text does */}
      <div className={cn("flex min-h-[56px] min-w-0 flex-1 items-center gap-3 py-2 pr-4", !last && "border-b-[0.5px] border-input")}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={cn("ios-body truncate", strong && "font-semibold", quiet && "text-muted-foreground")}>{title}</span>
          {sub && <span className="ios-foot truncate text-muted-foreground">{sub}</span>}
        </div>
        {end && <span className="ios-foot tabular shrink-0 text-faint-foreground">{end}</span>}
      </div>
    </div>
  )
}

/** Rows that belong together, on one filled card. */
export const Rows = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("overflow-hidden rounded-[22px] bg-popover", className)}>{children}</div>

export const Done = ({ children }: { children: React.ReactNode }) => (
  <span className="flex items-center gap-1 text-success">
    <Check className="size-3.5" strokeWidth={2.500} />
    {children}
  </span>
)

/** What a menu beside its button looks like. */
export function Menu({ items, className }: { items: { icon?: React.ReactNode; label: string; danger?: boolean }[]; className?: string }) {
  return (
    <div className={cn("ios-glass absolute z-[8] w-[226px] rounded-[26px] py-2", className)}>
      {items.map((x, i) => (
        <span key={x.label} className={cn("ios-body flex h-11 items-center gap-3.5 px-5 [&_svg]:size-5", x.danger && "text-destructive", x.danger && i > 0 && "mt-2 border-t-[0.5px] border-input pt-2 pb-0 h-[52px]")}>
          {x.icon}
          {x.label}
        </span>
      ))}
    </div>
  )
}
