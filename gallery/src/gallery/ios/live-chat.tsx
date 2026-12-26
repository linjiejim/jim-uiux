import * as React from "react"
import { ArrowDown, ArrowUp, Square } from "lucide-react"
import { cn } from "@/lib/utils"
import { t } from "../i18n"
import { Answer, Mine, Waiting } from "./parts"
import "./ios.css"

type Msg = { id: number; mine: boolean; text: string[]; state?: "waiting" | "stopped" }

const ANSWER_MS = 2000
const NEAR_END = 120

const QUESTIONS = () => [
  t("附近还有哪几个方向能去？", "Which other directions are nearby?"),
  t("下雨的话怎么办？", "What if it rains?"),
  t("要带哪些东西？", "What should I pack?"),
]
const ANSWERS = () => [
  [
    t("三个方向，路程都在两小时内。", "Three directions, each within two hours."),
    t("往东是礁石海岸，退潮时能赶海，早上去最好；中午太晒，没有树荫。", "East is a rocky shore. At low tide there are pools to explore; go early, since there's no shade by noon."),
    t("往南是长沙滩，路平，适合骑车。傍晚人少，日落在海上。", "South is a long flat beach, good for cycling. It empties by evening, and the sun sets over the water."),
    t("往北要爬一段山路，看得最远，但下雨就别去了，石阶很滑。", "North means a climb and the widest view. Skip it in rain: the steps get slippery."),
    t("如果只选一个，我会选南边：两天里天气最稳，回程也不堵。", "If you pick one, I'd go south: the steadiest weather of the two days and an easy way back."),
    t("骑车的话，北口有一家租车的小店，九点开门，傍晚五点半收车。", "For bikes, there's a rental shop at the north gate. It opens at nine and wants them back by half past five."),
    t("午饭在沙滩中段解决，两头都没有店。带一瓶水，路上补给少。", "Have lunch halfway along the beach; there's nothing at either end. Bring water, there's little on the way."),
    t("停车场在北口，周末十点以后就满了。坐车去的话，末班车是傍晚六点四十。", "The car park is at the north gate and fills up by ten at weekends. By bus, the last one back leaves at twenty to seven."),
  ],
  [t("把海边挪到周日，周六去老城，走走停停都在屋檐下。", "Move the sea to Sunday and spend Saturday in the old town, mostly under cover.")],
  [
    t("两天够用的就这些：", "For two days, this is enough:"),
    t("防晒、帽子、一双能下水的鞋。海边风大，带一件薄外套。", "Sunscreen, a hat, shoes that can get wet. It's windy by the water: bring a light jacket."),
    t("赶海要小桶和手套；想看日落就带上垫子。", "For the tide pools, a small bucket and gloves; for the sunset, something to sit on."),
    t("充电宝和现金各备一点，南边那家小店只收现金。", "A power bank and a little cash: the shop on the south beach takes nothing else."),
  ],
]

/** The one rule that a still picture can't show: the answer lands whole and is read from the question down. */
export function LiveChat() {
  const [msgs, setMsgs] = React.useState<Msg[]>(() => [
    { id: 1, mine: true, text: [t("周末去海边两天，帮我排一下", "Two days by the sea this weekend. Can you plan it?")] },
    { id: 2, mine: false, text: [t("周六上午出发，中午到，下午沿海边走，等日落。周日早起赶海，吃完午饭往回走。", "Leave Saturday morning, arrive by noon, walk the shore and wait for sunset. Tide pools early on Sunday, then back after lunch.")] },
  ])
  const [turn, setTurn] = React.useState(0)
  const [away, setAway] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  /** What the view holds on to: its end, the last question, or nothing once the person scrolls away. */
  const hold = React.useRef<"end" | "question" | null>("end")
  const timer = React.useRef<number | undefined>(undefined)
  const nextId = React.useRef(3)
  const waiting = msgs.at(-1)?.state === "waiting"
  const question = QUESTIONS()[turn % 3]

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  React.useLayoutEffect(() => {
    const el = box.current
    if (!el || !hold.current) return
    const end = el.scrollHeight - el.clientHeight
    const mine = el.querySelectorAll<HTMLElement>("[data-mine]")
    const last = mine[mine.length - 1]
    // a short answer ends at the end all the same; a long one starts at the top of the view
    el.scrollTop = hold.current === "question" && last ? Math.min(end, last.offsetTop - 16) : end
  }, [msgs])

  const send = () => {
    const id = nextId.current
    nextId.current += 2
    const at = turn % 3
    hold.current = "end"
    setTurn(turn + 1)
    setMsgs((m) => [...m, { id, mine: true, text: [question] }, { id: id + 1, mine: false, text: [], state: "waiting" }])
    timer.current = window.setTimeout(() => {
      if (hold.current === "end") hold.current = "question"
      setMsgs((m) => m.map((x) => (x.id === id + 1 ? { ...x, state: undefined, text: ANSWERS()[at] } : x)))
    }, ANSWER_MS)
  }
  const stop = () => {
    window.clearTimeout(timer.current)
    setMsgs((m) => m.map((x) => (x.state === "waiting" ? { ...x, state: "stopped", text: [t("已停止", "Stopped")] } : x)))
  }

  return (
    <div className="ios relative mx-auto flex h-[440px] w-full max-w-[390px] flex-col overflow-hidden rounded-[32px] border bg-background">
      <div
        ref={box}
        role="log"
        aria-label={t("示例对话", "Sample conversation")}
        tabIndex={0}
        // only the person's own scrolling changes what the view holds on to
        onWheel={() => (hold.current = null)}
        onTouchMove={() => (hold.current = null)}
        onScroll={(e) => {
          const el = e.currentTarget
          const far = el.scrollHeight - el.clientHeight - el.scrollTop > NEAR_END
          setAway(far)
          if (!far && hold.current === null) hold.current = "end"
        }}
        className="focus-inset relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4"
      >
        {msgs.map((m) =>
          m.mine ? (
            <div key={m.id} data-mine className="flex shrink-0 flex-col">
              <Mine>{m.text[0]}</Mine>
            </div>
          ) : (
            <div key={m.id} className="shrink-0">
              {m.state === "waiting" ? (
                <Waiting>{t("正在回复…", "Replying…")}</Waiting>
              ) : (
                <Answer>
                  {m.text.map((x) => (
                    <p key={x} className={cn(m.state === "stopped" && "text-muted-foreground")}>
                      {x}
                    </p>
                  ))}
                </Answer>
              )}
            </div>
          ),
        )}
      </div>
      {away && (
        <button
          type="button"
          aria-label={t("回到最新", "Back to the latest")}
          onClick={() => {
            hold.current = "end"
            const el = box.current
            if (el) el.scrollTop = el.scrollHeight
          }}
          className="ios-glass animate-fade-in absolute right-4 bottom-[84px] z-[2] grid size-11 place-items-center rounded-full"
        >
          <ArrowDown className="size-5" />
        </button>
      )}
      <div className="flex items-center gap-2 border-t p-3">
        <span className="ios-sub min-w-0 flex-1 truncate rounded-full bg-muted px-4 py-3">{question}</span>
        <button
          type="button"
          aria-label={waiting ? t("停下", "Stop") : t("发送", "Send")}
          onClick={waiting ? stop : send}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
        >
          {waiting ? <Square className="size-3.5 fill-current" /> : <ArrowUp className="size-5" />}
        </button>
      </div>
    </div>
  )
}
