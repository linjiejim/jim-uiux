import * as React from "react"
import { ArrowUpToLine, Bell, Camera, ChevronDown, ChevronUp, CircleAlert, Clock3, Copy, CornerUpLeft, Check, FileText, Image as ImageIcon, Menu, Pencil, RotateCw, Search, SquarePen, Trash2, Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"
import { t } from "../../i18n"
import { Btn, Press, Round, Row, Screen, Scroll, SheetHead, Strip, TextBox, TopBar, useMetrics } from "../controls"
import { useLater, usePhone } from "../engine"
import { useHold } from "../gestures"
import { Bullets, Card, Composer, PICTURE_NAMES, Picture, type PictureName, Shot, Spinner } from "./parts"
import { answer, type Msg, READY, type Tray, TRIPS, useDemo } from "./store"

const NEAR_END = 120
const ANSWER_MS = 1800

/** The conversation, wherever it is held: the app's own page, or a sheet over another one. */
export function Conversation({ which, about: from, header }: { which: "main" | "side"; about?: string; header: React.ReactNode }) {
  const phone = usePhone()
  const demo = useDemo()
  const m = useMetrics()
  const { preset } = demo
  const main = which === "main"
  const msgs = demo[which]
  const change = (f: (all: Msg[]) => Msg[]) => demo.setThread(which, f)
  const [text, setText] = React.useState((main && preset.draft) || "")
  const [tray, setTray] = React.useState<Tray[]>(() => (main ? (preset.tray ?? []) : []).map((f) => ({ ...f, id: demo.nextId() })))
  const [quote, setQuote] = React.useState(main ? preset.quote : undefined)
  const [about, setAbout] = React.useState(from)
  const [away, setAway] = React.useState(false)
  const [mineAbove, setMineAbove] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  const field = React.useRef<HTMLElement>(null)
  /** How tall the message box stands, with whatever is attached to it. */
  const [boxH, setBoxH] = React.useState(m.home + 64)
  const attach = React.useRef<HTMLButtonElement>(null)
  /** What the view holds on to: its end, the last question, or nothing once the person scrolls away. */
  const hold = React.useRef<"end" | "question" | null>("end")
  const waiting = msgs.find((x) => x.state === "waiting")
  const sending = msgs.find((x) => x.state === "sending")

  const lastMine = () => [...(box.current?.querySelectorAll<HTMLElement>("[data-mine]") ?? [])].at(-1)
  const clear = main ? m.top + 8 : 8
  const settle = React.useCallback(() => {
    const el = box.current
    if (!el || !hold.current) return
    const end = el.scrollHeight - el.clientHeight
    const mine = lastMine()
    if (hold.current === "question" && mine) {
      const y = el.scrollTop + (mine.getBoundingClientRect().top - el.getBoundingClientRect().top) / phone.scale
      // a short answer ends at the end all the same; a long one starts at the top of the view
      el.scrollTop = Math.min(end, y - clear)
    } else el.scrollTop = end
  }, [clear, phone.scale])
  const look = () => {
    const el = box.current
    if (!el) return
    const far = el.scrollHeight - el.clientHeight - el.scrollTop > NEAR_END
    const mine = lastMine()
    setAway(far)
    setMineAbove(!!mine && mine.getBoundingClientRect().bottom < el.getBoundingClientRect().top + clear * phone.scale)
    if (!far && hold.current === null) hold.current = "end"
  }
  React.useLayoutEffect(() => {
    if (preset.readingAt && main && box.current) {
      hold.current = null
      box.current.scrollTop = box.current.scrollHeight - box.current.clientHeight - preset.readingAt
    } else {
      if (msgs.at(-1)?.text && msgs.length > 2 && preset.thread === "landed" && main) hold.current = "question"
      settle()
    }
    look()
    // where it starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  React.useLayoutEffect(settle, [msgs, boxH, settle])
  // the keyboard takes its room over a quarter of a second: the last line comes along
  React.useEffect(() => {
    let frame = 0
    const until = performance.now() + 300
    const step = () => {
      settle()
      if (performance.now() < until) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [phone.writer === null, settle]) // eslint-disable-line react-hooks/exhaustive-deps

  // things that move on by themselves: sent, then answered, whole
  useLater(sending ? () => change((all) => all.map((x) => (x.id === sending.id ? { ...x, state: "read" as const } : x)).concat(waiting ? [] : [{ id: demo.nextId(), who: "them", state: "waiting" }])) : null, 600)
  useLater(
    waiting && !sending
      ? () => {
          const asked = [...msgs].reverse().find((x) => x.who === "me")
          if (hold.current === "end") hold.current = "question"
          change((all) => all.map((x) => (x.id === waiting.id ? { ...answer(asked?.text?.[0] ?? ""), id: x.id } : x)))
        }
      : null,
    ANSWER_MS,
  )
  const going = tray.find((f) => f.state === "up")
  useLater(going ? () => setTray((all) => all.map((f) => (f.id === going.id ? { ...f, state: undefined } : f))) : null, 900)

  const send = (line = text) => {
    hold.current = "end"
    if (!main) phone.growSheet()
    change((all) => [...all.map((x) => (x.who === "me" ? { ...x, state: undefined } : x)), { id: demo.nextId(), who: "me", text: line.trim() ? [line.trim()] : undefined, state: "sending", about, quote, files: tray.length ? tray : undefined }])
    setText("")
    setTray([])
    setQuote(undefined)
    setAbout(undefined)
  }
  const stop = () => change((all) => all.map((x) => (x.state === "waiting" ? { ...x, state: "stopped", text: [t("先给你写到这里：", "This is as far as I got:")] } : x)))
  const again = () => {
    hold.current = "end"
    change((all) => all.map((x) => (x.state === "failed" ? { ...x, state: "waiting" } : x)))
  }
  const decide = (id: number, yes: boolean) => {
    const old = demo.trips
    change((all) => all.map((x) => (x.id === id ? { ...x, offer: yes ? "yes" : "no" } : x)))
    if (!yes) return
    if (!old.some((x) => x.id === "sea")) demo.setTrips([TRIPS()[0], ...old])
    phone.say(t("已加进行程", "Added to trips"), () => {
      demo.setTrips(old)
      change((all) => all.map((x) => (x.id === id ? { ...x, offer: "open" } : x)))
    })
  }
  const add = (f: Omit<Tray, "id" | "state">) => setTray((all) => (all.length >= 3 ? all : [...all, { ...f, id: demo.nextId(), state: "up" }]))
  const attachMenu = (at: Element) =>
    phone.menu(at, [
      { icon: <Camera />, label: t("拍照", "Take a photo"), onPick: () => add({ of: "camp" }) },
      { icon: <ImageIcon />, label: t("从相册选", "Choose photos"), onPick: () => add({ of: "sea" }) },
      { icon: <FileText />, label: t("选文件", "Choose a file"), onPick: () => add({ name: t("渡轮时刻表.pdf", "ferry-times.pdf") }) },
    ])
  const words = (x: Msg) => [x.lead, ...(x.points ?? []), ...(x.text ?? [])].filter(Boolean).join(" ")
  const topOf = (el: Element | null) => {
    if (!el || !box.current) return
    hold.current = null
    box.current.scrollBy({ top: (el.getBoundingClientRect().top - box.current.getBoundingClientRect().top) / phone.scale - clear, behavior: "smooth" })
  }
  const heldMenu = (x: Msg, el: Element | null, at: { x: number; y: number }) =>
    phone.menu(at, [
      { icon: <Copy />, label: t("复制", "Copy"), onPick: () => phone.say(t("已复制", "Copied")) },
      {
        icon: <CornerUpLeft />,
        label: t("引用", "Quote"),
        onPick: () => {
          setQuote(words(x))
          // the reply is what comes next
          requestAnimationFrame(() => field.current?.focus({ preventScroll: true }))
        },
      },
      { icon: <ArrowUpToLine />, label: t("回到这条开头", "Go to its start"), onPick: () => topOf(el) },
    ])

  // a phone that starts with a menu open
  const open = React.useRef(main ? preset.open : undefined)
  React.useEffect(() => {
    if (open.current === "attach" && attach.current) attachMenu(attach.current)
    if (open.current === "held") {
      const el = [...(box.current?.querySelectorAll("[data-theirs]") ?? [])].at(0)
      const r = el?.getBoundingClientRect()
      const x = msgs.find((y) => y.who === "them")
      if (r && x) heldMenu(x, el!, { x: r.left + 60 * phone.scale, y: r.bottom - 6 * phone.scale })
    }
    open.current = undefined
    // to begin with only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const empty = msgs.length === 0
  const photo = (x: Msg, i: number) => phone.cover("viewer", { pics: x.pics, at: i, dark: true })
  return (
    <>
      <Scroll
        ref={box}
        top={clear}
        bottom={main ? `calc(${boxH + 8}px + var(--kb))` : 16}
        className={cn("gap-4", !main && empty && "justify-end")}
        role="log"
        aria-label={t("对话", "Conversation")}
        // only the person's own scrolling changes what the view holds on to
        onWheel={() => (hold.current = null)}
        onTouchMove={() => (hold.current = null)}
        onScroll={look}
        // anywhere but the box puts the keyboard away
        onClick={phone.putAway}
      >
        {!main && empty && (
          <div className="flex flex-col gap-2 pt-2">
            {[t("这两天会下雨吗？", "Will it rain on those days?"), t("要带什么？", "What should I pack?")].map((q) => (
              <Press key={q} onPress={() => send(q)} className="ph-body flex min-h-12 items-center rounded-[14px] border px-3.5">
                {q}
              </Press>
            ))}
          </div>
        )}
        {main && empty && <p className="ph-title m-auto text-center">{t("上午好，想去哪儿？", "Good morning. Where to?")}</p>}
        {msgs.map((x, i) => (
          <Message key={x.id} m={x} last={i === msgs.length - 1} held={preset.open === "held" && main && i === 1 && phone.popover !== null} onHold={(el, at) => heldMenu(x, el, at)} onPhoto={(n) => photo(x, n)} onDecide={(yes) => decide(x.id, yes)} onAgain={again} onAsk={send} />
        ))}
      </Scroll>
      {header}
      {main && (
        <div className="ph-on-kb absolute right-4 flex flex-col gap-2.5" style={{ bottom: `calc(var(--kb) + ${boxH + 4}px)` }}>
          {mineAbove && (
            <Round label={t("到我最后那句", "To my last line")} onPress={() => topOf(lastMine() ?? null)} className="ph-raised animate-fade-in size-11 [&_svg]:size-5">
              <ChevronUp />
            </Round>
          )}
          {away && (
            <Round
              label={t("回到最新", "To the latest")}
              count={preset.readingAt && hold.current === null ? 3 : undefined}
              onPress={() => {
                hold.current = "end"
                settle()
              }}
              className="ph-raised animate-fade-in size-11 [&_svg]:size-5"
            >
              <ChevronDown />
            </Round>
          )}
        </div>
      )}
      <Composer
        floating={main}
        onHeight={setBoxH}
        value={text}
        onChange={setText}
        onSend={() => send()}
        onStop={stop}
        busy={!!waiting || !!sending}
        about={about}
        onDropAbout={() => setAbout(undefined)}
        quote={quote}
        onDropQuote={() => setQuote(undefined)}
        tray={tray}
        onDrop={(id) => setTray((all) => all.filter((f) => f.id !== id))}
        onAttach={attachMenu}
        ready={READY()}
        shown={main && preset.typing}
        box={field}
        attach={attach}
      />
    </>
  )
}

function Message({ m, last, held, onHold, onPhoto, onDecide, onAgain, onAsk }: { m: Msg; last: boolean; held: boolean; onHold: (el: Element | null, at: { x: number; y: number }) => void; onPhoto: (i: number) => void; onDecide: (yes: boolean) => void; onAgain: () => void; onAsk: (q: string) => void }) {
  const el = React.useRef<HTMLDivElement>(null)
  const hold = useHold((at) => onHold(el.current, at))
  const day = m.day && <span className="ph-caption self-center font-medium text-faint-foreground">{m.day}</span>
  if (m.who === "me")
    return (
      <>
        {day}
        <div ref={el} data-mine className="animate-rise flex max-w-[84%] flex-col items-end gap-1.5 self-end" {...hold}>
          {m.about && <span className="ph-foot text-muted-foreground">{t(`关于：${m.about}`, `About: ${m.about}`)}</span>}
          {m.quote && <span className="ph-foot line-clamp-2 rounded-[10px] border-l-[3px] border-input bg-muted px-2.5 py-1.5 text-muted-foreground">{m.quote}</span>}
          {m.files && (
            <span className="flex gap-1.5">
              {m.files.map((f) => (f.of ? <Picture key={f.id} of={f.of} className="size-[96px]" /> : <span key={f.id} className="ph-sub flex h-12 items-center gap-2 rounded-[14px] border px-3"><Paperclip className="size-4 text-muted-foreground" />{f.name}</span>))}
            </span>
          )}
          {m.text && <div className={cn("ph-body rounded-[20px] bg-muted px-3.5 py-2 break-words transition-opacity", m.state === "sending" && "opacity-60")}>{m.text[0]}</div>}
          {m.state && <span className="ph-caption text-faint-foreground">{m.state === "sending" ? t("发送中", "Sending") : t("已读", "Read")}</span>}
        </div>
      </>
    )
  if (m.state === "waiting")
    return (
      <div className="flex items-center gap-2 text-muted-foreground" aria-live="polite">
        <Spinner />
        <span className="ph-sub truncate">{m.waited ?? t("正在回复…", "Replying…")}</span>
      </div>
    )
  if (m.state === "failed")
    return (
      <div className="flex items-center gap-3">
        <span className="ph-sub flex-1 text-destructive">{t("这次没有回答出来", "No answer came back this time")}</span>
        <Btn small onPress={onAgain}>
          <span className="flex items-center gap-1.5">
            <RotateCw className="size-4" />
            {t("再问一次", "Ask again")}
          </span>
        </Btn>
      </div>
    )
  if (m.broken)
    return (
      <div className="ph-sub flex items-center gap-2 rounded-[14px] bg-muted px-3.5 py-3 text-muted-foreground">
        <CircleAlert className="size-[18px] shrink-0" />
        {t("这张卡片显示不出来", "This card can't be shown")}
      </div>
    )
  const pics = m.pics && (m.pics.length === 1 ? <Shot of={m.pics[0]} onOpen={() => onPhoto(0)} style={{ width: 220, height: 165 }} /> : <Strip>{m.pics.map((p, i) => <Shot key={p} of={p} onOpen={() => onPhoto(i)} style={{ width: p === "town" ? 200 : 150, height: 200 }} />)}</Strip>)
  return (
    <>
      {day}
      <div ref={el} data-theirs className={cn("ph-body flex flex-col gap-2.5 transition-colors", held && "-mx-3 rounded-[20px] bg-muted p-3")} {...hold}>
        {pics}
        {m.chart && <TripChart />}
        {m.lead && <p>{m.lead}</p>}
        {m.points && <Bullets items={m.points} />}
        {m.text?.map((x) => <p key={x}>{x}</p>)}
        {m.state === "stopped" && <span className="ph-foot text-muted-foreground">{t("已停止", "Stopped")}</span>}
        {m.file && <FileCard {...m.file} />}
        {m.offer && <Offer state={m.offer} onDecide={onDecide} />}
      </div>
      {last && m.asks && (
        <div className="-mt-1 flex flex-wrap gap-2">
          {m.asks.map((q) => (
            <Press key={q} onPress={() => onAsk(q)} className="ph-sub min-h-11 rounded-full border px-4">
              {q}
            </Press>
          ))}
        </div>
      )}
    </>
  )
}

/** What the assistant wants to change. Nothing happens before a yes; decided, it folds to one line where it was. */
function Offer({ state, onDecide }: { state: "open" | "yes" | "no"; onDecide: (yes: boolean) => void }) {
  return (
    <Card>
      <div className="ph-foot flex items-center justify-between text-muted-foreground">
        <span className="font-medium">{t("提议：加进行程", "Proposal: add to trips")}</span>
        {state === "yes" && (
          <span className="flex items-center gap-1 text-success">
            <Check className="size-3.5" strokeWidth={2.500} />
            {t("已加进行程", "Added")}
          </span>
        )}
        {state === "no" && t("没有加", "Not added")}
      </div>
      <div className="flex items-center gap-3">
        <Picture of="sea" className="size-12 rounded-[10px]" />
        <div className="flex min-w-0 flex-col">
          <span className="ph-head">{t("海边两天", "Two days by the sea")}</span>
          <span className="ph-foot text-muted-foreground">{t("周六 09:00 出发 · 2 人", "Leaves Sat 09:00 · 2 people")}</span>
        </div>
      </div>
      {state === "open" && (
        <div className="mt-1 flex gap-2">
          <Btn className="flex-1" onPress={() => onDecide(false)}>
            {t("不要", "No thanks")}
          </Btn>
          <Btn primary className="flex-[1.4]" onPress={() => onDecide(true)}>
            {t("加进行程", "Add to trips")}
          </Btn>
        </div>
      )}
    </Card>
  )
}

const TripChart = () => (
  <Card>
    <span className="ph-foot text-muted-foreground">{t("今年的行程", "Trips this year")}</span>
    <span className="ph-title tabular">{t("9 次", "9 trips")}</span>
    <div className="mt-1 flex h-[72px] items-end gap-1.5" aria-hidden>
      {[1, 0, 1, 2, 1, 0, 1, 0, 2, 1, 0, 0].map((n, i) => (
        <span key={i} style={{ height: `${8 + n * 44}%` }} className={cn("flex-1 rounded-[4px]", n ? "bg-primary" : "bg-muted")} />
      ))}
    </div>
    <div className="ph-caption flex justify-between text-faint-foreground">
      <span>{t("1 月", "Jan")}</span>
      <span>{t("12 月", "Dec")}</span>
    </div>
  </Card>
)

function FileCard({ name, meta }: { name: string; meta: string }) {
  const { cover } = usePhone()
  return (
    <Press row onPress={() => cover("paper", { name })} className="flex w-full items-center gap-3 rounded-[14px] border p-3">
      <Paperclip className="size-5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="ph-sub truncate font-medium">{name}</span>
        <span className="ph-caption text-muted-foreground">{meta}</span>
      </span>
    </Press>
  )
}

/* ---------- where it is held ---------- */

/** The app's own page of it. */
export function ChatHome() {
  const phone = usePhone()
  const demo = useDemo()
  const [stale, setStale] = React.useState(!!demo.preset.stale)
  useLater(stale ? () => setStale(false) : null, 1600)
  const unread = demo.notices.filter((n) => !n.read).length
  return (
    <Screen>
      <Conversation
        which="main"
        header={
          <TopBar
            large
            title={t("助手", "Assistant")}
            note={stale ? t("加载中", "Loading") : undefined}
            actions={
              <>
                {demo.preset.drawer && (
                  <Round label={t("别的地方", "Everything else")} onPress={() => phone.setDrawer(true)}>
                    <Menu />
                  </Round>
                )}
                <Round label={t("消息", "Messages")} count={unread} onPress={() => phone.push("messages")}>
                  <Bell />
                </Round>
                <Round label={t("历史对话", "History")} onPress={() => phone.openSheet({ name: "history", at: 0.66, grows: true })}>
                  <Clock3 />
                </Round>
              </>
            }
          />
        }
      />
    </Screen>
  )
}

/** Over another page, told what that page is about. */
export function ChatSheet({ about, full }: { about?: string; full?: boolean }) {
  const phone = usePhone()
  return (
    <>
      <SheetHead title={t("助手", "Assistant")} close={full || phone.tall} />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <Conversation which="side" about={about} header={null} />
      </div>
    </>
  )
}

export function History() {
  const phone = usePhone()
  const demo = useDemo()
  const [q, setQ] = React.useState("")
  const [naming, setNaming] = React.useState<string | null>(null)
  const [name, setName] = React.useState("")
  const found = demo.chats.filter((c) => c.title.includes(q.trim()))
  const days = [...new Set(found.map((c) => c.day))]
  const open = (thread: "plan" | "chart" | "empty" | "one") => {
    demo.startOver("main", thread)
    phone.closeSheet()
  }
  const more = (id: string) => (at: { x: number; y: number }) => {
    const chat = demo.chats.find((c) => c.id === id)!
    phone.menu(at, [
      { icon: <Pencil />, label: t("改名", "Rename"), onPick: () => (setName(chat.title), setNaming(id)) },
      {
        icon: <Trash2 />,
        label: t("删除对话", "Delete chat"),
        danger: true,
        onPick: () => {
          const old = demo.chats
          demo.setChats(old.filter((c) => c.id !== id))
          phone.say(t("已删除 1 段对话", "1 chat deleted"), () => demo.setChats(old))
        },
      },
    ])
  }
  const rename = () => {
    if (name.trim()) demo.setChats(demo.chats.map((c) => (c.id === naming ? { ...c, title: name.trim() } : c)))
    setNaming(null)
  }
  return (
    <>
      <SheetHead
        title={t("历史对话", "History")}
        actions={
          <Round label={t("新对话", "New chat")} onPress={() => open("empty")}>
            <SquarePen />
          </Round>
        }
      />
      <div className="mx-4 mb-1 flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-muted px-4 text-muted-foreground">
        <Search className="size-[18px] shrink-0" />
        <TextBox value={q} onChange={setQ} placeholder={t("搜索对话", "Search")} label={t("搜索对话", "Search chats")} ready={[t("海边", "sea"), t("露营", "camping")]} className="text-foreground" />
      </div>
      <Scroll top={0} bottom={40} className="px-0">
        {found.length === 0 && <p className="ph-sub px-8 pt-10 text-center text-muted-foreground">{t("没有找到相关对话", "No chats match")}</p>}
        {days.map((day) => (
          <div key={day}>
            <span className="ph-foot block px-4 pt-3 pb-1 font-medium text-muted-foreground">{day}</span>
            {found
              .filter((c) => c.day === day)
              .map((c, i, all) =>
                naming === c.id ? (
                  <div key={c.id} className="flex min-h-14 items-center gap-2 px-4">
                    <TextBox autoFocus value={name} onChange={setName} onEnter={rename} placeholder={t("对话的名字", "Chat name")} label={t("对话的名字", "Chat name")} />
                    <Btn small onPress={rename}>
                      {t("改名", "Rename")}
                    </Btn>
                  </div>
                ) : (
                  <Row key={c.id} title={c.title} end={c.when} last={i === all.length - 1} onPress={() => open(c.id === "c1" ? "plan" : c.id === "c2" ? "chart" : "one")} onHold={more(c.id)} />
                ),
              )}
          </div>
        ))}
      </Scroll>
    </>
  )
}

/* ---------- pictures, full screen ---------- */

export { PICTURE_NAMES, type PictureName }
