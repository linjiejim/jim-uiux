import * as React from "react"
import { Bike, Building2, Image as ImageIcon, MapPin, Star, Tent, Umbrella } from "lucide-react"
import { t } from "../../i18n"
import type { PictureName } from "./parts"

/* The demo app's data: a few trips and a conversation about them. All made up. */

export type Trip = { id: string; icon: React.ReactNode; title: string; sub: string; time?: string; picture: PictureName; place: string; saved?: boolean }
export const TRIPS = (): Trip[] => [
  { id: "sea", icon: <Umbrella />, title: t("海边两天", "Two days by the sea"), sub: t("周六出发 · 2 人", "Leaves Saturday · 2 people"), time: "09:00", picture: "sea", place: t("南边的长沙滩", "The long beach, south"), saved: true },
  { id: "camp", icon: <Tent />, title: t("山里露营", "Camping in the hills"), sub: t("下周五 · 4 人", "Next Friday · 4 people"), time: "14:00", picture: "camp", place: t("北坡营地", "North slope camp") },
  { id: "town", icon: <Building2 />, title: t("老城走一圈", "A walk in the old town"), sub: t("还没定日期", "No date yet"), picture: "town", place: t("钟楼广场", "Clock tower square") },
  { id: "lake", icon: <Bike />, title: t("湖边骑车", "Cycling round the lake"), sub: t("还没定日期", "No date yet"), picture: "hill", place: t("东岸码头", "East shore pier") },
  { id: "show", icon: <ImageIcon />, title: t("看一场展", "See an exhibition"), sub: t("本月都行 · 1 人", "Any day this month · 1 person"), picture: "dusk", place: t("旧仓库 3 号", "Old warehouse 3") },
  { id: "peak", icon: <MapPin />, title: t("山顶看日出", "Sunrise from the summit"), sub: t("等天气好", "Waiting for clear skies"), picture: "hill", place: t("西峰观景台", "West peak lookout") },
  { id: "shop", icon: <Star />, title: t("去年那家小店", "Last year's little shop"), sub: t("顺路就去", "If it's on the way"), picture: "town", place: t("南门外", "Outside the south gate") },
  { id: "tide", icon: <Umbrella />, title: t("赶一次早潮", "Tide pools at dawn"), sub: t("看潮汐表", "Check the tide table"), picture: "sea", place: t("礁石湾", "Reef bay") },
]

export type Thing = { label: string; done: boolean }
const PACKING = (): Thing[] =>
  [t("防晒", "Sunscreen"), t("帽子", "Hat"), t("能下水的鞋", "Shoes for the water"), t("薄外套", "Light jacket"), t("小桶和手套", "Bucket and gloves"), t("垫子", "Something to sit on"), t("充电宝", "Power bank"), t("一点现金", "A little cash"), t("水", "Water"), t("毛巾", "Towel"), t("晕车药", "Travel pills"), t("塑料袋", "Plastic bags")].map((label, i) => ({ label, done: i < 2 }))

export type Notice = { id: string; title: string; sub: string; end: string; read: boolean; trip: string }
const NOTICES = (): Notice[] => [
  { id: "n1", title: t("明天出发，还有 10 样没收", "Leaving tomorrow, 10 things to pack"), sub: t("海边两天", "Two days by the sea"), end: "09:00", read: false, trip: "sea" },
  { id: "n2", title: t("时间改到周五下午", "Moved to Friday afternoon"), sub: t("山里露营", "Camping in the hills"), end: t("昨天", "Yesterday"), read: false, trip: "camp" },
  { id: "n3", title: t("展览延长到月底", "The exhibition runs to the month's end"), sub: t("看一场展", "See an exhibition"), end: t("周二", "Tue"), read: true, trip: "show" },
]

export type Chat = { id: string; title: string; when: string; day: string }
const CHATS = (): Chat[] => [
  { id: "c1", title: t("海边两天怎么排", "Two days by the sea"), when: "09:20", day: t("今天", "Today") },
  { id: "c2", title: t("露营的炉子怎么选", "Which camping stove"), when: t("周四", "Thu"), day: t("上周", "Last week") },
  { id: "c3", title: t("四个人的睡袋", "Sleeping bags for four"), when: t("周二", "Tue"), day: t("上周", "Last week") },
]

/* ---------- the conversation ---------- */

export type Tray = { id: number; of?: PictureName; name?: string; state?: "up" | "bad" }
export type Msg = {
  id: number
  who: "me" | "them"
  day?: string
  lead?: string
  points?: string[]
  text?: string[]
  state?: "sending" | "sent" | "read" | "waiting" | "stopped" | "failed"
  /** What it says while waiting, once that has taken a while. */
  waited?: string
  about?: string
  quote?: string
  files?: Tray[]
  pics?: PictureName[]
  file?: { name: string; meta: string }
  chart?: boolean
  broken?: boolean
  offer?: "open" | "yes" | "no"
  asks?: string[]
}
type Said = Omit<Msg, "id">

const ASK = () => t("周末去海边两天，帮我排一下", "Two days by the sea this weekend. Can you plan it?")
const PLAN = (): Said => ({
  who: "them",
  lead: t("两天别排太满：", "Two days, so keep it light:"),
  points: [
    t("周六上午出发，中午到；下午沿海边走，等日落。", "Saturday: leave in the morning, arrive by noon, walk the shore and wait for sunset."),
    t("周日早起赶海，吃完午饭往回走。", "Sunday: tide pools early, head back after lunch."),
  ],
})
const WHERE = () => t("附近还有哪几个方向能去？", "Which other directions are nearby?")
const LONG = (): Said => ({
  who: "them",
  text: [
    t("三个方向，路程都在两小时内。", "Three directions, each within two hours."),
    t("往东是礁石海岸，退潮时能赶海，早上去最好；中午太晒，没有树荫。", "East is a rocky shore. At low tide there are pools to explore; go early, since there's no shade by noon."),
    t("往南是长沙滩，路平，适合骑车。傍晚人少，日落在海上。", "South is a long flat beach, good for cycling. It empties by evening, and the sun sets over the water."),
    t("往北要爬一段山路，看得最远，但下雨就别去了，石阶很滑。", "North means a climb and the widest view. Skip it in rain: the steps get slippery."),
    t("如果只选一个，我会选南边：两天里天气最稳，回程也不堵。", "If you pick one, I'd go south: the steadiest weather of the two days and an easy way back."),
    t("骑车的话，北口有一家租车的小店，九点开门，傍晚五点半收车。", "For bikes, there's a rental shop at the north gate. It opens at nine and wants them back by half past five."),
    t("午饭在沙滩中段解决，两头都没有店。带一瓶水，路上补给少。", "Have lunch halfway along the beach; there's nothing at either end. Bring water, there's little on the way."),
    t("停车场在北口，周末十点以后就满了。坐车去的话，末班车是傍晚六点四十。", "The car park is at the north gate and fills up by ten at weekends. By bus, the last one back leaves at twenty to seven."),
  ],
})

/** What the assistant can say, by what was asked. */
export function answer(q: string): Said {
  const has = (...words: string[]) => words.some((w) => q.toLowerCase().includes(w))
  if (has("方向", "附近", "哪", "where", "direction", "nearby")) return LONG()
  if (has("雨", "rain", "天气", "weather"))
    return { who: "them", text: [t("周六下午有一阵小雨，两点前后。可以先去老城，雨停了再去海边。", "A light shower on Saturday, around two. Start in the old town and go to the sea once it stops.")], asks: [t("来几张照片", "Show me some pictures"), t("要带什么？", "What should I pack?")] }
  if (has("照片", "图", "样", "picture", "photo", "look")) return { who: "them", text: [t("三个方向各来一张，点开能看大图。", "One from each direction. Tap to see them large.")], pics: ["sea", "hill", "town", "dusk"] }
  if (has("带", "pack", "bring"))
    return { who: "them", lead: t("两天够用的就这些：", "For two days, this is enough:"), points: [t("防晒、帽子、能下水的鞋。", "Sunscreen, a hat, shoes that can get wet."), t("海边风大，带一件薄外套。", "It's windy by the water: a light jacket."), t("充电宝和一点现金，南边那家店只收现金。", "A power bank and a little cash: the south shop takes nothing else.")] }
  if (has("几次", "often", "今年", "this year")) return { who: "them", chart: true, text: [t("比去年多 3 次，多在春秋两季。", "Three more than last year, mostly in spring and autumn.")] }
  if (has("加", "就按", "排", "add", "go with", "plan")) return { who: "them", text: [t("好，确认一下就加进去：", "Good. Confirm and it goes in:")], offer: "open" }
  return { who: "them", text: [t("记下了。我按这个再想想，有变化会先问你。", "Noted. I'll work from that, and ask before I change anything.")], asks: [t("下雨怎么办？", "What if it rains?"), t("就按这个来", "Let's go with that")] }
}
/** Lines the keyboard offers, each leading to something different. */
export const READY = () => [t("下雨怎么办？", "What if it rains?"), t("来几张照片", "Show me some pictures"), t("就按这个来", "Let's go with that")]

const me = (text: string, more: Partial<Said> = {}): Said => ({ who: "me", text: [text], ...more })
const THREADS = {
  plan: () => [me(ASK(), { day: t("今天 09:20", "Today 09:20") }), { ...PLAN(), offer: "open" as const }],
  earlier: () => [me(ASK(), { day: t("昨天 21:04", "Yesterday 21:04") }), { ...PLAN(), offer: "yes" as const }],
  asked: () => [me(ASK(), { day: t("今天 09:20", "Today 09:20") }), PLAN()],
  waiting: () => [me(ASK()), { ...PLAN(), offer: "yes" as const }, me(WHERE()), { who: "them" as const, state: "waiting" as const }],
  waited: () => [me(ASK()), { ...PLAN(), offer: "yes" as const }, me(WHERE()), { who: "them" as const, state: "waiting" as const, waited: t("正在回复，已 2 分钟 · 查天气", "Replying, 2 min · checking weather") }],
  landed: () => [me(ASK()), { ...PLAN(), offer: "yes" as const }, me(WHERE()), LONG()],
  reading: () => [me(ASK()), PLAN(), me(WHERE()), LONG(), { who: "them" as const, text: [t("已经按南边排好了：", "Planned for the south:")], offer: "yes" as const }, { who: "them" as const, text: [t("周六晴，周日多云，都不下雨。", "Clear on Saturday, cloudy on Sunday, no rain.")] }, { who: "them" as const, text: [t("想看日落的话，傍晚五点半前到沙滩南头。", "For the sunset, be at the south end by half past five.")] }],
  chart: () => [me(t("今年出去过几次？", "How often did I get away this year?")), { who: "them" as const, chart: true, text: [t("比去年多 3 次，多在春秋两季。", "Three more than last year, mostly in spring and autumn.")] }],
  offer: () => [me(t("就按这个来", "Let's go with that")), { who: "them" as const, text: [t("好，确认一下就加进去：", "Good. Confirm and it goes in:")], offer: "open" as const }],
  done: () => [me(t("就按这个来", "Let's go with that")), { who: "them" as const, offer: "yes" as const }, { who: "them" as const, broken: true }, { who: "them" as const, text: [t("加好了。出发前一天晚上我提醒你收拾东西。", "Added. I'll remind you to pack the night before.")] }],
  one: () => [me(t("那边日落什么样？", "What's the sunset like there?")), { who: "them" as const, pics: ["dusk" as const], text: [t("正好落在海面上。上周的，六点零五分。", "Right over the water. Last week, five past six.")] }],
  many: () => [me(t("三个方向各来几张", "A few from each direction")), { who: "them" as const, pics: ["sea" as const, "hill" as const, "town" as const, "camp" as const, "dusk" as const], text: [t("左右滑着看，点开是大图。", "Swipe along the line; tap one to see it large.")], file: { name: t("海边两天.pdf", "sea-weekend.pdf"), meta: t("1.2 MB · 打开文件", "1.2 MB · Open") } }],
  sending: () => [me(ASK(), { state: "read" }), { who: "them" as const, state: "waiting" as const }, me(t("两个人，不开车", "Two of us, no car"), { state: "sending" })],
  stopped: () => [me(ASK()), { who: "them" as const, text: [t("两天别排太满：周六上午出发，中午到。", "Two days, so keep it light: leave Saturday morning, arrive by noon.")], state: "stopped" as const }],
  failed: () => [me(ASK()), { who: "them" as const, state: "failed" as const }],
  empty: () => [],
} satisfies Record<string, () => Said[]>
export type ThreadName = keyof typeof THREADS

/* ---------- how a phone starts ---------- */

export type Preset = {
  /** The app is the conversation; without it, tabs. */
  home?: "tabs" | "chat"
  drawer?: boolean
  thread?: ThreadName
  draft?: string
  tray?: Omit<Tray, "id">[]
  quote?: string
  /** The keyboard is up, the + menu open, a message held. */
  typing?: boolean
  open?: "attach" | "held" | "more" | "clear"
  /** The conversation is last time's; the new one is on its way. */
  stale?: boolean
  /** Where it has been scrolled to, from the end. */
  readingAt?: number
  trips?: "loading" | "empty" | "failed" | "stale"
  scroll?: number
  swiped?: string
  /** One trip has a name too long for its line. */
  long?: boolean
  gone?: string[]
  update?: boolean
}

type Store = {
  preset: Preset
  trips: Trip[]
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>
  tripState: "ready" | "loading" | "empty" | "failed"
  setTripState: (s: "ready" | "loading" | "empty" | "failed") => void
  packing: Thing[]
  setPacking: React.Dispatch<React.SetStateAction<Thing[]>>
  notices: Notice[]
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>
  chats: Chat[]
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>
  /** The app's own conversation, and the one held in a sheet beside a page. */
  main: Msg[]
  side: Msg[]
  setThread: (which: "main" | "side", change: (m: Msg[]) => Msg[]) => void
  startOver: (which: "main" | "side", name: ThreadName) => void
  nextId: () => number
  pushes: boolean
  setPushes: (on: boolean) => void
  update: boolean
  setUpdate: (on: boolean) => void
}
const Ctx = React.createContext<Store | null>(null)
export const useDemo = () => React.useContext(Ctx)!

export function DemoStore({ preset, children }: { preset: Preset; children: React.ReactNode }) {
  const next = React.useRef(1)
  const nextId = () => next.current++
  const made = (name: ThreadName): Msg[] => (THREADS[name]() as Said[]).map((m) => ({ ...m, id: nextId() }))
  const [trips, setTrips] = React.useState(() =>
    TRIPS()
      .filter((x) => !preset.gone?.includes(x.id))
      .map((x) => (preset.long && x.id === "camp" ? { ...x, title: t("山里露营，先看天气再定营地", "Camping, pick the site by the weather"), sub: t("下周五 · 4 人 · 还差一顶帐篷", "Next Friday · 4 people · one tent short") } : x)),
  )
  const [tripState, setTripState] = React.useState<Store["tripState"]>(preset.trips === "stale" || !preset.trips ? "ready" : preset.trips)
  const [packing, setPacking] = React.useState(PACKING)
  const [notices, setNotices] = React.useState(NOTICES)
  const [chats, setChats] = React.useState(CHATS)
  const [main, setMain] = React.useState(() => made(preset.thread ?? "plan"))
  const [side, setSide] = React.useState<Msg[]>([])
  const [pushes, setPushes] = React.useState(false)
  const [update, setUpdate] = React.useState(!!preset.update)
  return (
    <Ctx.Provider
      value={{
        preset, trips, setTrips, tripState, setTripState, packing, setPacking, notices, setNotices, chats, setChats, main, side,
        setThread: (which, change) => (which === "main" ? setMain : setSide)(change),
        startOver: (which, name) => (which === "main" ? setMain : setSide)(made(name)),
        nextId, pushes, setPushes, update, setUpdate,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}
