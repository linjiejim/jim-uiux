import * as React from "react"
import { Archive, Backpack, Bell, Check, ChevronRight, Clock3, CloudOff, Compass, Download, Ellipsis, MapPin, MessageCircle, Pencil, Plus, RotateCw, Settings, Share, Star, Trash2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { t } from "../../i18n"
import { Btn, Choice, Fold, Press, Round, Row, Rows, Screen, Scroll, SheetHead, Strip, SwipeRow, TabBar, TextBox, TopBar, useMetrics } from "../controls"
import { useLater, usePhone } from "../engine"
import { useDrag } from "../gestures"
import { ChatHome } from "./chat"
import { Center, PICTURE_NAMES, Picture, type PictureName, Shot, Spinner } from "./parts"
import { type Trip, TRIPS, useDemo } from "./store"

/* ---------- the tabs ---------- */

export function Tabs() {
  const { tab } = usePhone()
  const demo = useDemo()
  const unread = demo.notices.filter((n) => !n.read).length
  return (
    <>
      {tab === "trips" && <Trips root />}
      {tab === "saved" && <Saved root />}
      {tab === "messages" && <Messages root />}
      {tab === "settings" && <SettingsPage root />}
      <TabBar
        items={[
          { key: "trips", icon: <Compass />, label: t("行程", "Trips") },
          { key: "saved", icon: <Star />, label: t("收藏", "Saved") },
          { key: "messages", icon: <Bell />, label: t("消息", "Messages"), count: unread || undefined },
          { key: "settings", icon: <Settings />, label: t("设置", "Settings") },
        ]}
      />
      {demo.update && <UpdateBar />}
    </>
  )
}

/** Under a tab bar a page keeps its last line clear of it; pushed, of the home bar. */
const useRoom = (root?: boolean) => {
  const m = useMetrics()
  return (root ? m.tabs : m.home) + 16
}

/** The assistant, on every page in the same place; it steps aside for the keyboard. */
function Ask({ about, root }: { about?: string; root?: boolean }) {
  const phone = usePhone()
  const demo = useDemo()
  const m = useMetrics()
  if (phone.writer) return null
  return (
    <Press
      aria-label={about ? t(`问助手，关于${about}`, `Ask about ${about}`) : t("问助手", "Ask the assistant")}
      onPress={() => {
        demo.startOver("side", "empty")
        phone.openSheet({ name: "chat", props: { about }, at: 0.5, grows: true })
      }}
      // Android's message comes up from the bottom: the button makes room for it
      style={{ bottom: (root ? m.tabs + 6 : m.home) + 8 + (phone.os === "android" && phone.note ? 60 : 0) }}
      className={cn("ph-on-kb absolute right-4 grid size-14 place-items-center [&_svg]:size-6", phone.os === "ios" ? "ph-raised rounded-full" : "rounded-[16px] bg-primary text-primary-foreground shadow-popover")}
    >
      <MessageCircle />
    </Press>
  )
}

const useTripMenu = () => {
  const phone = usePhone()
  const demo = useDemo()
  const archive = (trip: Trip) => {
    const old = demo.trips
    demo.setTrips(old.filter((x) => x.id !== trip.id))
    phone.say(t(`已归档「${trip.title}」`, `Archived “${trip.title}”`), () => demo.setTrips(old))
  }
  const save = (trip: Trip) => {
    demo.setTrips((all) => all.map((x) => (x.id === trip.id ? { ...x, saved: !x.saved } : x)))
    phone.say(trip.saved ? t("已取消收藏", "No longer saved") : t("已收藏", "Saved"))
  }
  return { archive, save }
}

export function Trips({ root }: { root?: boolean }) {
  const phone = usePhone()
  const demo = useDemo()
  const m = useMetrics()
  const { archive, save } = useTripMenu()
  const [leaving, setLeaving] = React.useState<Trip | null>(null)
  const [rows, setRows] = React.useState(demo.trips)
  // one that has gone folds away before the list forgets it
  if (rows !== demo.trips && !leaving) setRows(demo.trips)
  const { tripState: state } = demo
  useLater(state === "loading" ? () => demo.setTripState("ready") : null, 1400)
  const more = React.useRef<HTMLButtonElement>(null)
  const old = () => {
    const before = demo.trips
    demo.setTrips(before.slice(0, 3))
    phone.say(t("已清空 3 个行程", "3 trips cleared"), () => demo.setTrips(before))
  }
  const askClear = (at: Element | null) => phone.ask(at, { title: t("清空 3 个已结束的行程？", "Clear 3 past trips?"), action: t("清空行程", "Clear trips"), onYes: old })
  const openMore = (at: Element | null) =>
    phone.menu(at, [
      { icon: <Pencil />, label: t("改排序", "Change the order"), onPick: () => (demo.setTrips([...demo.trips].reverse()), phone.say(t("已倒过来排", "Order reversed"))) },
      { icon: <RotateCw />, label: t("刷新", "Refresh"), onPick: () => demo.setTripState("loading") },
      { icon: <Trash2 />, label: t("清空已结束的", "Clear past trips"), danger: true, onPick: () => askClear(at) },
    ])
  const start = React.useRef(demo.preset.open)
  React.useEffect(() => {
    if (start.current === "more") openMore(more.current)
    if (start.current === "clear") askClear(more.current)
    start.current = undefined
    // to begin with only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const create = () => phone.openSheet({ name: "new", at: "fit" })
  return (
    <Screen grouped>
      {state === "ready" && rows.length > 0 && (
        <Scroll bottom={useRoom(root) + 64} startAt={demo.preset.scroll} className="gap-4">
          <Rows>
            {rows.map((r, i) => {
              const gone = leaving?.id === r.id
              return (
                <Fold
                  key={r.id}
                  gone={gone}
                  onGone={() => {
                    setLeaving(null)
                    archive(r)
                  }}
                >
                  <SwipeRow
                    icon={r.icon}
                    title={r.title}
                    sub={r.sub}
                    end={r.id === "sea" ? `${demo.packing.filter((x) => x.done).length}/${demo.packing.length}` : r.id === "camp" ? "0/14" : undefined}
                    last={i === rows.length - 1}
                    defaultOpen={demo.preset.swiped === r.id}
                    full
                    onPress={() => phone.push("trip", { id: r.id })}
                    actions={[
                      { icon: <Star className={cn(r.saved && "fill-current")} />, label: r.saved ? t("取消", "Unsave") : t("收藏", "Save"), onPick: () => save(r) },
                      { icon: <Archive />, label: t("归档", "Archive"), onPick: () => setLeaving(r) },
                    ]}
                  />
                </Fold>
              )
            })}
          </Rows>
        </Scroll>
      )}
      {state === "loading" && (
        <div className="px-4" style={{ paddingTop: m.top + 10 }} role="status" aria-label={t("加载中", "Loading")}>
          <Rows className="flex flex-col gap-7 px-4 py-5">
            {["62%", "48%", "70%", "54%", "60%"].map((w) => (
              <div key={w} className="flex flex-col gap-2.5">
                <span style={{ width: w }} className="block h-3.5 rounded-full bg-muted" />
                <span className="block h-3.5 w-1/3 rounded-full bg-muted" />
              </div>
            ))}
          </Rows>
        </div>
      )}
      {(state === "empty" || (state === "ready" && rows.length === 0)) && (
        <Center icon={<Compass />} title={t("还没有行程", "No trips yet")} body={t("想去哪儿先记一笔，日期以后再定", "Note where you'd like to go; the date can wait")}>
          <Btn primary onPress={create}>
            {t("新建行程", "New trip")}
          </Btn>
        </Center>
      )}
      {state === "failed" && (
        <Center icon={<CloudOff />} title={t("行程没有读出来", "Trips didn't load")} body={t("网络断了，连上再试", "You're offline. Reconnect and try again")}>
          <Btn onPress={() => demo.setTripState("loading")}>
            <span className="flex items-center gap-2">
              <RotateCw className="size-[18px]" />
              {t("重试", "Try again")}
            </span>
          </Btn>
        </Center>
      )}
      <TopBar
        large
        back={!root}
        title={t("行程", "Trips")}
        actions={
          <>
            <Round label={t("新建行程", "New trip")} onPress={create}>
              <Plus />
            </Round>
            <Press ref={more} aria-label={t("更多", "More")} onPress={(e) => openMore(e.currentTarget)} className={cn("grid shrink-0 place-items-center rounded-full", phone.os === "ios" ? "ph-raised size-11 [&_svg]:size-5" : "size-12 [&_svg]:size-6")}>
              <Ellipsis className={phone.os === "android" ? "rotate-90" : undefined} />
            </Press>
          </>
        }
      />
      {state === "ready" && !demo.update && <Ask root={root} />}
    </Screen>
  )
}

export function Saved({ root }: { root?: boolean }) {
  const phone = usePhone()
  const demo = useDemo()
  const saved = demo.trips.filter((x) => x.saved)
  return (
    <Screen grouped>
      {saved.length ? (
        <Scroll bottom={useRoom(root)}>
          <Rows>
            {saved.map((r, i) => (
              <Row key={r.id} icon={r.icon} title={r.title} sub={r.sub} last={i === saved.length - 1} onPress={() => phone.push("trip", { id: r.id })} />
            ))}
          </Rows>
        </Scroll>
      ) : (
        <Center icon={<Star />} title={t("还没有收藏", "Nothing saved yet")} body={t("在行程上往左滑，点「收藏」", "Swipe a trip to the left and press Save")} />
      )}
      <TopBar large back={!root} title={t("收藏", "Saved")} />
    </Screen>
  )
}

export function Messages({ root }: { root?: boolean }) {
  const phone = usePhone()
  const demo = useDemo()
  return (
    <Screen grouped>
      <Scroll bottom={useRoom(root)} className="gap-4">
        {!demo.pushes && (
          <div className="flex items-center gap-3 rounded-[20px] bg-popover py-3 pr-3 pl-4">
            <span className="ph-sub flex-1">{t("出发前一天、有人改了行程时，让手机提醒你", "Get a reminder the day before, or when someone changes the trip")}</span>
            <Btn small className="shrink-0" onPress={() => phone.cover("permission")}>
              {t("打开通知", "Turn on")}
            </Btn>
          </div>
        )}
        <Rows>
          {demo.notices.map((n, i) => (
            <Row
              key={n.id}
              strong={!n.read}
              quiet={n.read}
              title={n.title}
              sub={n.sub}
              end={n.end}
              last={i === demo.notices.length - 1}
              onPress={() => {
                demo.setNotices((all) => all.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
                phone.push("trip", { id: n.trip })
              }}
            />
          ))}
        </Rows>
      </Scroll>
      <TopBar
        large
        back={!root}
        title={t("消息", "Messages")}
        actions={
          <Round label={t("全部标为已读", "Mark all as read")} onPress={() => demo.setNotices((all) => all.map((x) => ({ ...x, read: true })))}>
            <Check />
          </Round>
        }
      />
    </Screen>
  )
}

export function SettingsPage({ root }: { root?: boolean }) {
  const phone = usePhone()
  const demo = useDemo()
  const { look, setLook } = phone
  const group = "ph-foot px-4 pb-1.5 font-medium text-muted-foreground"
  return (
    <Screen grouped>
      <Scroll bottom={useRoom(root)} className="gap-5">
        <div>
          <span className={cn(group, "block")}>{t("文字大小", "Text size")}</span>
          <Rows className="p-3">
            <Choice label={t("文字大小", "Text size")} value={String(look.text ?? 1)} onChange={(v) => setLook({ ...look, text: Number(v) })} options={[{ value: "1", label: t("标准", "Standard") }, { value: "1.15", label: t("大", "Large") }, { value: "1.35", label: t("特大", "Largest") }]} />
          </Rows>
        </div>
        <div>
          <span className={cn(group, "block")}>{t("外观", "Appearance")}</span>
          <Rows className="flex flex-col gap-3 p-3">
            <Choice label={t("深浅", "Light or dark")} value={look.dark ? "dark" : "system"} onChange={(v) => setLook({ ...look, dark: v === "dark" })} options={[{ value: "system", label: t("跟随系统", "System") }, { value: "dark", label: t("深色", "Dark") }]} />
            <Choice label={t("主题", "Theme")} value={look.skin ?? "none"} onChange={(v) => setLook({ ...look, skin: v === "none" ? undefined : v })} options={[{ value: "none", label: t("默认", "Default") }, { value: "press", label: t("纸刊", "Press") }, { value: "candy", label: t("软糖", "Candy") }]} />
          </Rows>
        </div>
        <div>
          <span className={cn(group, "block")}>{t("其他", "Other")}</span>
          <Rows>
            <Row title={t("通知", "Notifications")} end={demo.pushes ? t("已打开", "On") : t("没打开", "Off")} more onPress={() => (demo.pushes ? demo.setPushes(false) : phone.cover("permission"))} />
            <Row title={t("检查更新", "Check for updates")} end="2.4" last onPress={() => demo.setUpdate(true)} />
          </Rows>
        </div>
      </Scroll>
      <TopBar large back={!root} title={t("设置", "Settings")} />
    </Screen>
  )
}

/** A new version says it is ready; the person restarts. */
function UpdateBar() {
  const phone = usePhone()
  const demo = useDemo()
  const m = useMetrics()
  return (
    <div style={{ bottom: m.tabs + 4 }} className={cn("ph-raised animate-fade-in absolute inset-x-4 flex min-h-[54px] items-center pr-1 pl-5", phone.os === "ios" ? "rounded-full" : "rounded-[16px]")}>
      <span className="ph-sub flex-1">{t("新版本准备好了", "A new version is ready")}</span>
      <Press
        onPress={() => {
          demo.setUpdate(false)
          phone.setTab("trips")
          phone.say(t("已更新到 2.5", "Updated to 2.5"))
        }}
        className="ph-sub min-h-11 rounded-full px-3 font-semibold"
      >
        {t("重启应用", "Restart")}
      </Press>
      <Press aria-label={t("以后再说", "Not now")} onPress={() => demo.setUpdate(false)} className="grid size-11 place-items-center rounded-full text-muted-foreground">
        <X className="size-4" />
      </Press>
    </div>
  )
}

/* ---------- pages pushed over them ---------- */

const useTrip = (id: string) => {
  const demo = useDemo()
  return demo.trips.find((x) => x.id === id) ?? TRIPS().find((x) => x.id === id) ?? TRIPS()[0]
}

export function TripPage({ id }: { id: string }) {
  const phone = usePhone()
  const demo = useDemo()
  const trip = useTrip(id)
  const { archive } = useTripMenu()
  const pics: PictureName[] = [trip.picture, "dusk", "hill", "town"]
  const more = (at: Element) =>
    phone.menu(at, [
      { icon: <Pencil />, label: t("改名", "Rename"), onPick: () => phone.openSheet({ name: "rename", props: { id: trip.id }, at: "fit" }) },
      { icon: <Share />, label: t("分享行程", "Share trip"), onPick: () => phone.say(t("链接已复制", "Link copied")) },
      {
        icon: <Trash2 />,
        label: t("删除行程", "Delete trip"),
        danger: true,
        onPick: () =>
          phone.ask(at, {
            title: t(`删除「${trip.title}」？`, `Delete “${trip.title}”?`),
            body: t("清单和照片会一起删掉", "Its list and pictures go too"),
            action: t("删除行程", "Delete trip"),
            onYes: () => {
              phone.pop()
              archive(trip)
            },
          }),
      },
    ])
  return (
    <Screen grouped={phone.os === "ios"}>
      <Scroll bottom={useRoom() + 64} className="gap-4">
        <span className="ph-large">{trip.title}</span>
        <Strip>
          {pics.map((p, i) => (
            <Shot key={p} of={p} onOpen={() => phone.cover("viewer", { pics, at: i, dark: true })} style={{ width: i ? 150 : 210, height: 170 }} />
          ))}
        </Strip>
        <Rows className={phone.os === "android" ? "border" : undefined}>
          <Row icon={<Clock3 />} title={trip.time ? t(`周六 ${trip.time} 出发`, `Leaves Sat ${trip.time}`) : t("还没定时间", "No time yet")} sub={trip.time ? t("周日傍晚回来", "Back Sunday evening") : undefined} more onPress={() => phone.openSheet({ name: "time", props: { id: trip.id }, at: "fit" })} />
          <Row icon={<MapPin />} title={trip.place} sub={t("一小时四十分", "1 h 40 min")} more onPress={() => phone.push("place", { id: trip.id })} />
          <Row icon={<Backpack />} title={t("要带的东西", "Packing")} end={`${demo.packing.filter((x) => x.done).length}/${demo.packing.length}`} more last onPress={() => phone.push("packing")} />
        </Rows>
        <p className="ph-body px-1 text-muted-foreground">{t("停车场在北口，傍晚六点关。沙滩上没有树荫，中午别去。", "Park at the north gate; it closes at six. There's no shade on the beach, so avoid noon.")}</p>
      </Scroll>
      <TopBar
        back
        actions={
          <Round label={t("更多", "More")} onPress={(e) => more(e.currentTarget)}>
            <Ellipsis className={phone.os === "android" ? "rotate-90" : undefined} />
          </Round>
        }
      />
      <Ask about={trip.title} />
    </Screen>
  )
}

export function Packing() {
  const phone = usePhone()
  const demo = useDemo()
  const m = useMetrics()
  const left = demo.packing.filter((x) => !x.done).length
  const all = () => {
    const before = demo.packing
    demo.setPacking(before.map((x) => ({ ...x, done: true })))
    phone.say(t("都收好了", "All packed"), () => demo.setPacking(before))
  }
  return (
    <Screen>
      <Scroll bottom={m.home + 84}>
        {demo.packing.map((x, i) => (
          <Row
            key={x.label}
            className="pl-0"
            quiet={x.done}
            title={x.label}
            label={x.done ? t(`${x.label}，已收`, `${x.label}, packed`) : x.label}
            end={x.done ? <Check className="size-5 text-success" /> : <span className="block size-5 rounded-full border-[1.5px] border-input" />}
            last={i === demo.packing.length - 1}
            onPress={() => demo.setPacking((list) => list.map((y) => (y === x ? { ...y, done: !y.done } : y)))}
          />
        ))}
      </Scroll>
      <TopBar back title={t("要带的东西", "Packing")} note={left ? t(`还差 ${left} 样`, `${left} to go`) : undefined} />
      <div className="absolute inset-x-0 bottom-0 px-4 pt-10" style={{ paddingBottom: m.home + 6 }}>
        <div className={cn("pointer-events-none absolute inset-0", phone.os === "ios" ? "ph-fade-bottom" : "top-6 bg-background")} />
        <Btn primary className="relative w-full" disabled={!left} onPress={all}>
          {left ? t("都收好了", "All packed") : t("已全部收好", "Everything is packed")}
        </Btn>
      </div>
    </Screen>
  )
}

export function PlacePage({ id, covering }: { id: string; covering?: boolean }) {
  const phone = usePhone()
  const trip = useTrip(id)
  const pics: PictureName[] = [trip.picture, "dusk"]
  return (
    <Screen>
      <Scroll bottom={useRoom()} className="gap-4">
        <Shot of={trip.picture} onOpen={() => phone.cover("viewer", { pics, at: 0, dark: true })} className="w-full rounded-[20px]" style={{ height: 230 }} />
        <span className="ph-large">{trip.place}</span>
        <p className="ph-body text-muted-foreground">{t("一小时四十分。停车场在北口，傍晚六点关。沙滩朝西，日落落在海上。", "An hour and forty minutes. Park at the north gate; it closes at six. The beach faces west: the sun sets over the water.")}</p>
        <Btn onPress={() => phone.say(t("已收藏", "Saved"))}>{t("收藏这里", "Save this place")}</Btn>
      </Scroll>
      <TopBar
        back={covering ? undefined : true}
        actions={
          covering ? (
            <Round label={t("关闭", "Close")} onPress={phone.uncover}>
              <X />
            </Round>
          ) : undefined
        }
      />
    </Screen>
  )
}

/* ---------- in a sheet ---------- */

const TIMES = ["08:00", "09:00", "10:30", "14:00"]
/** One small thing: as tall as what is in it. */
export function TimeSheet({ id }: { id: string }) {
  const phone = usePhone()
  const demo = useDemo()
  const m = useMetrics()
  const trip = useTrip(id)
  const [time, setTime] = React.useState(trip.time ?? TIMES[1])
  const done = () => {
    demo.setTrips((all) => all.map((x) => (x.id === id ? { ...x, time } : x)))
    phone.closeSheet()
  }
  return (
    <>
      <SheetHead title={t("改出发时间", "Change the time")} />
      <div className="flex flex-col gap-4 px-4 pt-1" style={{ paddingBottom: m.home + 8 }}>
        <Choice label={t("出发时间", "Time")} value={time} onChange={setTime} options={TIMES.map((x) => ({ value: x, label: x }))} />
        <Btn primary onPress={done}>
          {t("改成这个时间", "Set this time")}
        </Btn>
      </div>
    </>
  )
}

/** A name to give: the keyboard is up as the sheet arrives. */
export function NameSheet({ id }: { id?: string }) {
  const phone = usePhone()
  const demo = useDemo()
  const m = useMetrics()
  const old = demo.trips.find((x) => x.id === id)
  const [name, setName] = React.useState(old?.title ?? "")
  const [ready, setReady] = React.useState(false)
  // with the sheet still rising, the keyboard would fight it
  React.useEffect(() => {
    const timer = window.setTimeout(() => setReady(phone.live), 280)
    return () => window.clearTimeout(timer)
  }, [phone.live])
  const done = () => {
    const title = name.trim()
    if (!title) return
    if (old) demo.setTrips((all) => all.map((x) => (x.id === old.id ? { ...x, title } : x)))
    else {
      demo.setTrips((all) => [{ id: `t${demo.nextId()}`, icon: <MapPin />, title, sub: t("还没定日期", "No date yet"), picture: "hill", place: title }, ...all])
      demo.setTripState("ready")
    }
    phone.closeSheet()
  }
  return (
    <>
      <SheetHead title={old ? t("改名", "Rename") : t("新建行程", "New trip")} />
      <div className="flex flex-col gap-4 px-4 pt-1" style={{ paddingBottom: phone.writer ? 12 : m.home + 8 }}>
        <div className="flex min-h-12 items-center rounded-[14px] bg-muted px-4">
          <TextBox key={String(ready)} autoFocus={ready} value={name} onChange={setName} onEnter={done} placeholder={t("想去哪儿", "Where to")} label={t("行程的名字", "Trip name")} ready={[t("坐船去小岛", "A boat to the island"), t("看一场雪", "See the snow")]} />
        </div>
        <Btn primary disabled={!name.trim()} onPress={done}>
          {old ? t("改名", "Rename") : t("新建行程", "Create trip")}
        </Btn>
      </div>
    </>
  )
}

/** A list to choose from: opens at 60%, pulls up to full. */
export function PickSheet() {
  const phone = usePhone()
  const demo = useDemo()
  return (
    <>
      <SheetHead title={t("加到哪个行程", "Add to which trip")} />
      <Scroll top={0} className="px-0">
        {demo.trips.map((r, i) => (
          <Row
            key={r.id}
            icon={r.icon}
            title={r.title}
            sub={r.sub}
            last={i === demo.trips.length - 1}
            onPress={() => {
              phone.closeSheet()
              phone.say(t(`已加到「${r.title}」`, `Added to “${r.title}”`))
            }}
          />
        ))}
      </Scroll>
    </>
  )
}

/** Two ways out of a sheet, for the page about them. */
export function LinksSheet() {
  const phone = usePhone()
  return (
    <>
      <SheetHead title={t("助手", "Assistant")} />
      <Scroll top={4} className="gap-4">
        <div className="ph-body self-end rounded-[20px] bg-muted px-3.5 py-2">{t("附近能去哪儿？", "What's nearby?")}</div>
        <p className="ph-body">{t("往南是长沙滩，路平，适合骑车。傍晚人少，日落在海上。", "South is a long flat beach, good for cycling. It empties by evening, and the sun sets over the water.")}</p>
        <Press row onPress={() => phone.cover("place", { id: "sea", covering: true })} className="flex w-full items-center gap-3 rounded-[20px] border p-3.5">
          <Picture of="sea" className="size-12 rounded-[10px]" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="ph-head">{t("长沙滩", "The long beach")}</span>
            <span className="ph-foot text-muted-foreground">{t("看一眼，看完还回来", "A look, then back here")}</span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" />
        </Press>
        <Btn onPress={() => phone.leaveFor("packing")}>{t("去收拾东西", "Go and pack")}</Btn>
      </Scroll>
    </>
  )
}

/* ---------- over everything ---------- */

/** The system's own question, asked only after a yes on the page. */
export function Permission() {
  const phone = usePhone()
  const demo = useDemo()
  const ios = phone.os === "ios"
  const answer = (yes: boolean) => () => {
    demo.setPushes(yes)
    phone.uncover()
    if (yes) phone.say(t("通知已打开", "Notifications are on"))
  }
  const button = (label: string, yes: boolean) => (
    <Press key={label} onPress={answer(yes)} className={cn("ph-body min-h-12 rounded-full px-4 text-center font-medium", ios ? "flex-1 bg-muted" : "w-full bg-muted")}>
      {label}
    </Press>
  )
  return (
    <div className="absolute inset-0 grid place-items-center bg-scrim px-10">
      <div role="alertdialog" aria-label={t("系统询问", "The system asks")} className={cn("flex w-full flex-col items-center gap-3 bg-popover p-5 text-center", ios ? "rounded-[34px]" : "rounded-[28px]")}>
        {!ios && <Bell className="size-6 text-muted-foreground" />}
        <span className="ph-head">{ios ? t("“行程”想给你发送通知", "“Trips” Would Like to Send You Notifications") : t("允许“行程”向你发送通知吗？", "Allow Trips to send you notifications?")}</span>
        <div className={cn("mt-2 flex w-full gap-2", !ios && "flex-col")}>{ios ? [button(t("不允许", "Don't Allow"), false), button(t("允许", "Allow"), true)] : [button(t("允许", "Allow"), true), button(t("不允许", "Don't allow"), false)]}</div>
      </div>
    </div>
  )
}

/** A file, opened: over everything, closed back to where it was. */
export function Paper({ name }: { name: string }) {
  const phone = usePhone()
  const [loading, setLoading] = React.useState(true)
  useLater(loading ? () => setLoading(false) : null, 700)
  return (
    <Screen grouped>
      <Scroll>
        {loading ? (
          <Spinner className="m-auto" />
        ) : (
          <div className="ph-sub flex flex-col gap-3 rounded-[14px] bg-background p-6">
            <span className="ph-title3">{t("海边两天", "Two days by the sea")}</span>
            <p>{t("周六 09:00 出发，中午到长沙滩北口。", "Saturday 09:00: leave. Reach the north gate by noon.")}</p>
            <p>{t("14:00 沿海边走；17:30 到南头等日落。", "14:00 walk the shore; 17:30 at the south end for the sunset.")}</p>
            <p>{t("周日 06:10 退潮，赶海两小时；午饭后返程。", "Sunday 06:10 low tide, two hours at the pools; head back after lunch.")}</p>
          </div>
        )}
      </Scroll>
      <TopBar
        title={name}
        actions={
          <Round label={t("关闭", "Close")} onPress={phone.uncover}>
            <X />
          </Round>
        }
      />
    </Screen>
  )
}

/** Pictures, full screen: swipe through, pull down to put away (the page shows through more the further it goes), press twice to come closer. */
export function Viewer({ pics, at = 0 }: { pics: PictureName[]; at?: number }) {
  const phone = usePhone()
  const m = useMetrics()
  const [i, setI] = React.useState(at)
  const [near, setNear] = React.useState(false)
  const strip = React.useRef<HTMLDivElement>(null)
  const ground = React.useRef<HTMLDivElement>(null)
  const move = (x: number, y: number, settle: boolean) => {
    for (const el of [strip.current, ground.current]) el?.classList.toggle("ph-settle", settle)
    if (strip.current) strip.current.style.transform = `translate(${x}px, ${y}px)`
    if (ground.current) ground.current.style.opacity = String(1 - Math.min(0.8, Math.max(0, y) / 320))
  }
  const go = (to: number) => {
    const next = Math.max(0, Math.min(pics.length - 1, to))
    setI(next)
    setNear(false)
    move(-next * 390, 0, true)
  }
  const across = useDrag({
    axis: "x",
    scale: phone.scale,
    onMove: ({ dx }) => move(-i * 390 + ((i === 0 && dx > 0) || (i === pics.length - 1 && dx < 0) ? dx / 3 : dx), 0, false),
    onEnd: ({ dx }, { thrown, cancelled }) => go(cancelled || (Math.abs(dx) < 110 && !thrown) ? i : i - Math.sign(dx)),
  })
  const down = useDrag({
    axis: "y",
    dir: 1,
    scale: phone.scale,
    onMove: ({ dy }) => move(-i * 390, dy, false),
    onEnd: ({ dy }, { thrown, cancelled }) => {
      if (!cancelled && (dy > 110 || thrown)) phone.uncover()
      else move(-i * 390, 0, true)
    },
  })
  return (
    <div
      className="dark absolute inset-0 text-foreground"
      onPointerDown={(e) => {
        across.onPointerDown(e)
        down.onPointerDown(e)
      }}
      onKeyDown={(e) => (e.key === "ArrowLeft" ? go(i - 1) : e.key === "ArrowRight" ? go(i + 1) : undefined)}
      role="group"
      aria-label={t(`看图，第 ${i + 1} 张，共 ${pics.length} 张`, `Picture ${i + 1} of ${pics.length}`)}
    >
      <div ref={ground} className="absolute inset-0 bg-background" />
      <div ref={strip} className="absolute inset-0 flex touch-none" style={{ transform: `translate(${-at * 390}px, 0px)` }} onDoubleClick={() => setNear(!near)}>
        {pics.map((p, n) => (
          <div key={`${p}${n}`} className="grid h-full w-[390px] shrink-0 place-items-center">
            <Picture of={p} className={cn("ph-settle w-full rounded-none border-0", near && n === i && "scale-150")} style={{ height: 390 }} />
          </div>
        ))}
      </div>
      <div className="absolute inset-x-4 flex items-center justify-between" style={{ top: m.status + 4 }}>
        <span className="ph-sub tabular rounded-full bg-muted px-3 py-1.5">
          {i + 1} / {pics.length}
        </span>
        <span className="flex gap-2">
          <Round label={t("存到相册", "Save to photos")} onPress={() => phone.say(t(`已存「${PICTURE_NAMES()[pics[i]]}」`, `Saved “${PICTURE_NAMES()[pics[i]]}”`))} className="bg-muted">
            <Download />
          </Round>
          <Round label={t("关闭", "Close")} onPress={phone.uncover} className="bg-muted">
            <X />
          </Round>
        </span>
      </div>
    </div>
  )
}

/* ---------- the app whose home is the conversation ---------- */

export function SideMenu() {
  const phone = usePhone()
  const demo = useDemo()
  const unread = demo.notices.filter((n) => !n.read).length
  const items = [
    { name: "trips", icon: <Compass />, label: t("行程", "Trips"), n: demo.trips.length },
    { name: "saved", icon: <Star />, label: t("收藏", "Saved"), n: demo.trips.filter((x) => x.saved).length },
    { name: "messages", icon: <Bell />, label: t("消息", "Messages"), n: unread },
    { name: "settings", icon: <Settings />, label: t("设置", "Settings"), n: 0 },
  ]
  return (
    <div className="flex h-full flex-col gap-1 px-2 pt-[70px]">
      {items.map((x) => (
        <Press key={x.name} row onPress={() => phone.push(x.name)} className="ph-body flex min-h-12 items-center gap-3.5 rounded-[14px] px-3.5 [&_svg]:size-[22px] [&_svg]:text-muted-foreground">
          {x.icon}
          <span className="flex-1">{x.label}</span>
          {x.n > 0 && <span className="ph-sub tabular text-muted-foreground">{x.n}</span>}
        </Press>
      ))}
      <span className="ph-foot px-3.5 pt-5 pb-1 font-medium text-muted-foreground">{t("最近的对话", "Recent")}</span>
      {demo.chats.slice(0, 3).map((c) => (
        <Press
          key={c.id}
          row
          onPress={() => {
            demo.startOver("main", c.id === "c1" ? "plan" : c.id === "c2" ? "chart" : "one")
            phone.setDrawer(false)
          }}
          className="ph-body min-h-12 truncate rounded-[14px] px-3.5"
        >
          {c.title}
        </Press>
      ))}
    </div>
  )
}

export { ChatHome }
