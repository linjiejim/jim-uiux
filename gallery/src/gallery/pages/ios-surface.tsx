import * as React from "react"
import { Archive, Bell, Bike, Building2, ChevronLeft, CloudOff, Compass, Ellipsis, Image as ImageIcon, MapPin, Plus, RotateCw, Settings, Star, Tent, Umbrella, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { DocPage, Example, Rules, Spec } from "../doc"
import { t } from "../i18n"
import { AsPage, Glass, Phone, Phones, TabBar, TopBar } from "../ios/phone"
import { ListRow, PlainButton, Rows } from "../ios/parts"

const TABS = () => [
  { icon: <Compass />, label: t("行程", "Trips") },
  { icon: <Star />, label: t("收藏", "Saved") },
  { icon: <Bell />, label: t("消息", "Messages"), count: 2 },
  { icon: <Settings />, label: t("设置", "Settings") },
]

type Trip = { icon: React.ReactNode; title: string; sub: string; end?: string }
const TRIPS = (): Trip[] => [
  { icon: <Umbrella />, title: t("海边两天", "Two days by the sea"), sub: t("周六出发 · 2 人", "Leaves Saturday · 2 people"), end: "2/9" },
  { icon: <Tent />, title: t("山里露营", "Camping in the hills"), sub: t("下周五 · 4 人", "Next Friday · 4 people"), end: "0/14" },
  { icon: <Building2 />, title: t("老城走一圈", "A walk in the old town"), sub: t("还没定日期", "No date yet") },
  { icon: <Bike />, title: t("湖边骑车", "Cycling round the lake"), sub: t("还没定日期", "No date yet") },
  { icon: <ImageIcon />, title: t("看一场展", "See an exhibition"), sub: t("本月都行 · 1 人", "Any day this month · 1 person") },
  { icon: <MapPin />, title: t("山顶看日出", "Sunrise from the summit"), sub: t("等天气好", "Waiting for clear skies") },
  { icon: <Star />, title: t("去年那家小店", "Last year's little shop"), sub: t("顺路就去", "If it's on the way") },
]

const list = (rows = TRIPS()) => (
  <Rows>
    {rows.map((r, i) => (
      <ListRow key={r.title} {...r} last={i === rows.length - 1} />
    ))}
  </Rows>
)

const add = (
  <Glass>
    <Plus />
  </Glass>
)

/** A page scrolled a little: its rows run out under the top and behind the tab bar. */
function Scrolled({ children, by = 0, className }: { children: React.ReactNode; by?: number; className?: string }) {
  return (
    <div className={cn("flex-1 overflow-hidden bg-sunken [--background:var(--sunken)]", className)}>
      <div style={{ marginTop: 116 - by }} className="flex flex-col gap-4 px-4">
        {children}
      </div>
    </div>
  )
}

const Toast = ({ children, action }: { children: React.ReactNode; action?: string }) => (
  <div className="absolute top-[62px] left-1/2 z-[8] flex min-h-12 -translate-x-1/2 items-center gap-1 rounded-full bg-inverse py-1 pr-1.5 pl-5 whitespace-nowrap text-inverse-foreground">
    <span className={cn("ios-sub font-medium", !action && "pr-3.5")}>{children}</span>
    {action && <span className="ios-sub grid h-10 place-items-center px-3.5 font-semibold underline underline-offset-4">{action}</span>}
  </div>
)

const Center = ({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action: React.ReactNode }) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-8 pt-12 text-center">
    <span className="mb-1 text-faint-foreground [&_svg]:size-9">{icon}</span>
    <span className="ios-headline">{title}</span>
    <span className="ios-sub mb-2 text-muted-foreground">{body}</span>
    {action}
  </div>
)

const Bone = ({ w }: { w: string }) => <span style={{ width: w }} className="block h-3.5 rounded-full bg-muted" />

export function IosSurfacePage() {
  return (
    <DocPage
      title={t("iOS · 界面", "iOS · Surfaces")}
      lead={t("页头和安全区、列表、状态、字号、主题、提示。手机是网页画的示意图。", "Page tops and safe areas, lists, states, text size, themes, messages. The phones are drawings in HTML.")}
      info={t(
        <p>和网页一样的规则（五种状态、撤销还是确认、文案、版本更新）不在这里重复，文档里给了链接，这里只写手机上不同的地方。</p>,
        <p>Rules shared with the web (the five states, undo or confirm, copy, updates) aren't repeated; the doc links to them. This page is about what differs on a phone.</p>,
      )}
      source="references/ios/surface.md"
    >
      <Example title={t("页头和屏幕两头", "Page tops and the screen's two ends")} note={t("内容铺到屏幕边，顶上渐隐，不画整条底色和分隔线。页头一直在，不随滚动收起。", "Content runs to the screen's edges and fades at the top, with no solid strip and no line. The page's top stays; it doesn't fold as you scroll.")}>
        <Phones shot="ui-edges">
          <Phone label={t("列表滚动时，顶上渐隐，底下从悬浮的标签栏后面过", "A list scrolled: it fades at the top and passes behind the floating tab bar")} caption={t("往下滚：标题和按钮还在原位", "Scrolled: title and buttons stay where they were")}>
            <div className="contents [--background:var(--sunken)]">
              <TopBar large title={t("行程", "Trips")} actions={add} />
            </div>
            <Scrolled by={36}>
              {list()}
              {list(TRIPS().slice(2, 6))}
            </Scrolled>
            <TabBar active={0} items={TABS()} />
          </Phone>
          <Phone label={t("二级页：返回和标题固定，主要操作固定在底部", "A pushed page: back and title stay, the main action sits at the bottom")} caption={t("二级页：最要紧的一个操作固定在底部", "A pushed page: its one main action sits at the bottom")}>
            <TopBar
              back={
                <Glass>
                  <ChevronLeft />
                </Glass>
              }
              title={t("要带的东西", "Packing")}
              actions={
                <Glass>
                  <Ellipsis />
                </Glass>
              }
            />
            <div className="flex-1 overflow-hidden px-4 pt-[92px]">
              {[t("防晒", "Sunscreen"), t("帽子", "Hat"), t("能下水的鞋", "Shoes for the water"), t("薄外套", "Light jacket"), t("小桶和手套", "Bucket and gloves"), t("垫子", "Something to sit on"), t("充电宝", "Power bank"), t("一点现金", "A little cash"), t("水", "Water"), t("毛巾", "Towel")].map((x, i) => (
                <ListRow key={x} className="pl-0" title={x} quiet={i < 2} end={i < 2 ? t("已收", "Packed") : undefined} />
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 z-[5] px-4 pt-10 pb-[38px]">
              <div className="ios-fade-bottom absolute inset-0" />
              <PlainButton primary className="relative">
                {t("都收好了", "All packed")}
              </PlainButton>
            </div>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("列表", "Lists")} note={t("行按下变底色，不变淡。左滑露出操作，一滑到底直接做最外面那个；同样的操作在 ⋯ 或详情里也有。", "A pressed row takes a fill, it doesn't fade. Swipe left for its actions, all the way for the outermost one; the same actions live in ⋯ or the detail.")}>
        <Phones shot="ui-list">
          <Phone height={470} cut="bottom" label={t("一行往左滑开，露出收藏和归档", "A row swiped open: save and archive")} caption={t("左滑：常用的放最外面", "Swipe left: the common one outermost")}>
            <div className="flex-1 bg-sunken px-4 pt-[80px]">
              <Rows>
                {TRIPS().slice(0, 5).map((r, i) =>
                  i === 1 ? (
                    <div key={r.title} className="flex">
                      <ListRow
                        icon={r.icon}
                        title={t("山里露营，先看天气再定营地", "Camping, pick the site by the weather")}
                        sub={t("下周五 · 4 人 · 还差一顶帐篷", "Next Friday · 4 people · one tent short")}
                        className="-ml-[152px] w-full shrink-0"
                      />
                      <span className="ios-foot flex w-[76px] shrink-0 flex-col items-center justify-center gap-1 bg-muted font-medium [&_svg]:size-5">
                        <Star />
                        {t("收藏", "Save")}
                      </span>
                      <span className="ios-foot flex w-[76px] shrink-0 flex-col items-center justify-center gap-1 bg-primary font-medium text-primary-foreground [&_svg]:size-5">
                        <Archive />
                        {t("归档", "Archive")}
                      </span>
                    </div>
                  ) : (
                    <ListRow key={r.title} {...r} last={i === 4} />
                  ),
                )}
              </Rows>
            </div>
          </Phone>
          <Phone height={470} cut="bottom" dark label={t("归档后那一行收起，顶上提示带撤销", "The archived row folds away; a message at the top offers undo")} caption={t("做完就收起那一行，提示里能撤销", "The row folds away, and the message offers undo")}>
            <div className="flex-1 bg-sunken px-4 pt-[122px]">{list(TRIPS().filter((_, i) => i !== 1).slice(0, 5))}</div>
            <Toast action={t("撤销", "Undo")}>{t("已归档「山里露营」", "Archived “Camping in the hills”")}</Toast>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("加载、空、出错", "Loading, empty, failed")} note={t("有旧内容就一直留着。读取失败分两种：还没内容，就地说并给重试；已经有内容，弹一条提示就够。", "Keep old content if there is any. A failed load comes in two kinds: with nothing yet, say so in place with a retry; with content on screen, a short message is enough.")}>
        <Phones shot="ui-states">
          <Phone height={470} cut="bottom" scale={0.53} label={t("加载中：静态骨架", "Loading: a still skeleton")} caption={t("第一次加载", "First load")}>
            <div className="flex-1 bg-sunken px-4 pt-[80px]">
              <Rows className="flex flex-col gap-7 px-4 py-5">
                {["62%", "48%", "70%", "54%", "60%"].map((w) => (
                  <div key={w} className="flex flex-col gap-2.5">
                    <Bone w={w} />
                    <Bone w="34%" />
                  </div>
                ))}
              </Rows>
            </div>
          </Phone>
          <Phone height={470} cut="bottom" scale={0.53} label={t("空：还没有行程，给一个新建按钮", "Empty: no trips yet, with a way to make one")} caption={t("空：下一步做什么", "Empty: what to do next")}>
            <Center icon={<Compass />} title={t("还没有行程", "No trips yet")} body={t("想去哪儿先记一笔，日期以后再定", "Note where you'd like to go; the date can wait")} action={<PlainButton primary>{t("新建行程", "New trip")}</PlainButton>} />
          </Phone>
          <Phone height={470} cut="bottom" scale={0.53} label={t("出错：没连上，给重试", "Failed: no connection, with a retry")} caption={t("出错，还没有内容", "Failed, with nothing to show")}>
            <Center
              icon={<CloudOff />}
              title={t("行程没有读出来", "Trips didn't load")}
              body={t("网络断了，连上再试", "You're offline. Reconnect and try again")}
              action={
                <PlainButton>
                  <span className="flex items-center gap-2">
                    <RotateCw className="size-[18px]" />
                    {t("重试", "Try again")}
                  </span>
                </PlainButton>
              }
            />
          </Phone>
          <Phone height={470} cut="bottom" scale={0.53} label={t("刷新失败：旧内容还在，顶上一条提示", "Refresh failed: the old list stays, a message at the top")} caption={t("出错，旧内容留着", "Failed, the old list stays")}>
            <div className="flex-1 bg-sunken px-4 pt-[122px]">{list(TRIPS().slice(0, 5))}</div>
            <Toast>{t("没刷新成，这是 09:20 的", "Couldn't refresh. This is from 09:20")}</Toast>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("字号", "Text size")} note={t("App 里的字号设置乘在系统字号上。放大后标题折行，数字那一列不折、不被挤没。", "The app's own setting multiplies the system's. Enlarged, titles wrap; the column of numbers neither wraps nor disappears.")}>
        <Phones shot="ui-type">
          {[
            { k: "std", zoom: 1, cap: t("标准", "Standard") },
            { k: "big", zoom: 1.35, cap: t("大一档，系统字号也调大", "One step up, with the system's raised too") },
          ].map(({ k, zoom, cap }) => (
            <Phone key={k} height={400} cut="bottom" label={t("同一张列表在两种字号下", "The same list at two text sizes")} caption={cap}>
              <div className="flex-1 bg-sunken px-4 pt-[80px]">
                <Rows>
                  {[
                    { title: t("海边两天", "Two days by the sea"), sub: t("周六出发 · 2 人", "Leaves Saturday · 2 people"), end: "2/9" },
                    { title: t("山里露营，先看天气再定营地", "Camping, pick the site by the weather"), sub: t("下周五 · 4 人", "Next Friday · 4 people"), end: "10/14" },
                    { title: t("湖边骑车", "Cycling round the lake"), sub: t("还没定日期", "No date yet"), end: "1/5" },
                  ].map((r, i) => (
                      <div key={r.title} className={cn("flex items-center gap-3 px-4 py-2.5", i < 2 && "border-b-[0.5px] border-input")}>
                        <div style={{ zoom }} className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="ios-body">{r.title}</span>
                          <span className="ios-foot text-muted-foreground">{r.sub}</span>
                        </div>
                        <span style={{ zoom }} className="ios-body tabular shrink-0 whitespace-nowrap text-muted-foreground">
                          {r.end}
                        </span>
                      </div>
                    ))}
                </Rows>
              </div>
            </Phone>
          ))}
        </Phones>
      </Example>

      <Example title={t("主题", "Themes")} note={t("同一个骨架换颜色、圆角、字体。页面只认语义名，不写「如果是某套外观」。", "One skeleton, different colours, corners and type. Pages know meanings only, never “if this look, then…”.")}>
        <Phones shot="ui-themes">
          {[
            { key: "light", cap: <AsPage light={t("默认，浅色", "Default, light")} dark={t("默认，跟着页面", "Default, as the page")} /> },
            { key: "dark", dark: true, cap: t("默认，深色", "Default, dark") },
            { key: "press", skin: "press", cap: t("纸刊", "Press") },
            { key: "candy", skin: "candy", cap: t("软糖", "Candy") },
          ].map(({ key, dark, skin, cap }) => (
            <Phone key={key} scale={0.53} dark={dark} skin={skin} label={t("同一页在不同主题下", "The same page in another theme")} caption={cap}>
              <div className="contents [--background:var(--sunken)]">
                <TopBar large title={t("行程", "Trips")} actions={add} />
              </div>
              <Scrolled>
                {list(TRIPS().slice(0, 3))}
                <PlainButton primary>{t("新建行程", "New trip")}</PlainButton>
              </Scrolled>
              <TabBar active={0} items={TABS()} />
            </Phone>
          ))}
        </Phones>
      </Example>

      <Example title={t("更新和通知", "Updates and notifications")} note={t("新版本准备好了说一声，重启由人点。要通知权限之前，先在用得上的地方说清为什么。", "A new version says it's ready; the person restarts. Before asking for notifications, say why, in the place where they'd help.")}>
        <Phones shot="ui-messages">
          <Phone cut="top" height={330} label={t("底部一条：新版本准备好了，重启应用", "A bar at the bottom: a new version is ready, restart")} caption={t("更新：一直留着，也能先不管", "Update: it stays, and can be waved away")}>
            <div className="flex-1 overflow-hidden bg-sunken px-4 pt-3">{list(TRIPS().slice(1, 6))}</div>
            <div className="ios-glass absolute inset-x-4 bottom-[96px] z-[7] flex min-h-[54px] items-center gap-1 rounded-full pr-1.5 pl-5">
              <span className="ios-sub flex-1">{t("新版本准备好了", "A new version is ready")}</span>
              <span className="ios-sub px-2 font-semibold">{t("重启应用", "Restart")}</span>
              <span className="grid size-10 place-items-center text-muted-foreground">
                <X className="size-4" />
              </span>
            </div>
            <TabBar active={0} items={TABS()} />
          </Phone>
          <Phone cut="top" height={330} label={t("消息页里说明为什么要通知，再给打开按钮", "The messages page says why, then offers the button")} caption={t("通知：先说用处，点了才弹系统的询问", "Notifications: the reason first, the system's question after a yes")}>
            <div className="flex flex-1 flex-col gap-4 bg-sunken px-4 pt-4">
              <div className="flex items-center gap-3 rounded-[20px] bg-popover py-3 pr-3 pl-4">
                <span className="ios-sub flex-1">{t("出发前一天、有人改了行程时，让手机提醒你", "Get a reminder the day before, or when someone changes the trip")}</span>
                <PlainButton small className="shrink-0">
                  {t("打开通知", "Turn on")}
                </PlainButton>
              </div>
              <Rows>
                <ListRow strong title={t("明天出发，还有 5 样没收", "Leaving tomorrow, 5 things to pack")} sub={t("海边两天", "Two days by the sea")} end="09:00" />
                <ListRow quiet title={t("时间改到周五晚上", "Moved to Friday evening")} sub={t("山里露营", "Camping in the hills")} end={t("昨天", "Yesterday")} last />
              </Rows>
            </div>
            <TabBar active={2} items={TABS()} />
          </Phone>
        </Phones>
      </Example>

      <Example title={t("尺寸", "Sizes")}>
        <Spec
          rows={[
            [t("页边距", "Page edge"), t("16，抽屉和页面一样", "16, in pages and sheets alike")],
            [t("圆角", "Corners"), t("卡片 20，输入框和小框 14，缩略图 10；胶囊是高的一半。都用连续圆角", "Cards 20, fields and small boxes 14, thumbnails 10; capsules half their height. Continuous corners throughout")],
            [t("点按", "Touch"), t("至少 44 × 44，圆按钮整个圆都能点", "At least 44 × 44; the whole of a round button takes the tap")],
            [t("提示条", "Messages"), t("从顶上出来，4 秒；带撤销的 8 秒。点一下或往上推就走", "From the top, 4 s; 8 s with undo. A tap or a push up sends it away")],
            [t("震动", "Haptics"), t("切换轻点一下，成功或失败用通知型；打开一行不震", "Selection for a switch, notification for success or failure; none for opening a row")],
          ]}
        />
      </Example>

      <Example title={t("要和不要", "Do and don't")} canvas="none">
        <Rules
          dos={[
            t("系统控件（标签栏、键盘、抽屉）跟着 App 的深浅色一起变", "Have the system's parts (tab bar, keyboard, sheets) follow the app's light or dark"),
            t("列表里只放静止的缩略图，会动的点进去看", "Only still thumbnails in a list; motion is for the detail"),
            t("数字列给最小宽度，不写死宽度", "Give a column of numbers a minimum width, not a fixed one"),
          ]}
          donts={[
            t("毛玻璃铺在内容上：它只给浮着的控件", "Glass under content: it's for controls that float"),
            t("一打开 App 就要通知权限", "Asking for notifications at first launch"),
            t("同一页有两处在算安全区", "Two places on one page both adding the safe area"),
          ]}
        />
      </Example>
    </DocPage>
  )
}
