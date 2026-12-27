import * as React from "react"
import { ArrowRight, Bell, ChevronLeft, Clock3, Compass, MapPin, Menu as MenuIcon, Settings, Star, Tent, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { DocPage, Example, Rules, Spec } from "../doc"
import { t } from "../i18n"
import { Glass, Phone, Phones, Sheet, TopBar } from "../ios/phone"
import { Answer, Card, Composer, ListRow, Mine, Picture, PlainButton, Rows, Thread } from "../ios/parts"
import { SystemShot } from "../ios/system-shot"
import tabsLight from "../../../../references/ios/images/system-tabs.webp"
import tabsDark from "../../../../references/ios/images/system-tabs-dark.webp"
import menuLight from "../../../../references/ios/images/system-menu.webp"
import menuDark from "../../../../references/ios/images/system-menu-dark.webp"
import confirmLight from "../../../../references/ios/images/system-confirm.webp"
import confirmDark from "../../../../references/ios/images/system-confirm-dark.webp"
import lostLight from "../../../../references/ios/images/system-no-source.webp"
import lostDark from "../../../../references/ios/images/system-no-source-dark.webp"

const X_BUTTON = (
  <Glass>
    <X />
  </Glass>
)
const BACK = (
  <Glass>
    <ChevronLeft />
  </Glass>
)

const talk = () => (
  <>
    <Mine>{t("附近能去哪儿？", "What's nearby?")}</Mine>
    <Answer>{t("往南是长沙滩，路平，适合骑车。傍晚人少，日落在海上。", "South is a long flat beach, good for cycling. It empties by evening, and the sun sets over the water.")}</Answer>
    <Card>
      <div className="flex items-center gap-3">
        <Picture of="sea" className="size-12 rounded-[10px]" />
        <span className="ios-headline flex-1">{t("长沙滩", "The long beach")}</span>
        <ArrowRight className="size-5 text-muted-foreground" />
      </div>
    </Card>
  </>
)

const Trips = ({ title = t("行程", "Trips") }: { title?: string }) => (
  <div className="flex flex-1 flex-col gap-4 bg-sunken px-4 pt-[116px]">
    <span className="ios-large-title">{title}</span>
    <Rows>
      <ListRow icon={<Clock3 />} title={t("海边两天", "Two days by the sea")} sub={t("周六出发 · 2 人", "Leaves Saturday · 2 people")} />
      <ListRow icon={<Tent />} title={t("山里露营", "Camping in the hills")} sub={t("下周五 · 4 人", "Next Friday · 4 people")} />
      <ListRow icon={<MapPin />} title={t("老城走一圈", "A walk in the old town")} sub={t("还没定日期", "No date yet")} last />
    </Rows>
  </div>
)

const Place = ({ close }: { close?: boolean }) => (
  <>
    <TopBar back={close ? undefined : BACK} actions={close ? X_BUTTON : undefined} />
    <div className="flex flex-1 flex-col gap-4 px-4 pt-[116px]">
      <Picture of="sea" className="w-full rounded-[20px]" style={{ height: 230 }} />
      <span className="ios-large-title">{t("长沙滩", "The long beach")}</span>
      <span className="ios-body text-muted-foreground">{t("一小时四十分。停车场在北口，傍晚六点关。", "An hour and forty minutes. Park at the north gate; it closes at six.")}</span>
    </div>
  </>
)

function Step({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ArrowRight aria-hidden className="mt-36 size-5 shrink-0 text-faint-foreground max-sm:hidden" />
      {children}
    </>
  )
}

const small = { scale: 0.46, height: 700 } as const

export function IosNavigationPage() {
  return (
    <DocPage
      title={t("iOS · 导航和手势", "iOS · Navigation and gestures")}
      lead={t("标签栏、系统抽屉、菜单、返回。能用系统的就用系统的，自己只定什么时候用哪一样。", "Tab bar, system sheets, menus, going back. Use the system's own wherever there is one; decide only when to use which.")}
      info={t(
        <p>标签栏、菜单、确认框是 iOS 26.5 模拟器里拍的真实系统控件，内容是演示数据。其余是网页画的示意图。</p>,
        <p>The tab bar, menus and confirmations are the real system controls, photographed in an iOS 26.5 simulator with sample data in Chinese. The rest are drawings in HTML.</p>,
      )}
      source="references/ios/navigation.md"
    >
      <Example title={t("首页怎么分", "What the first screen is")} note={t("有 3–5 个常去的地方，用系统标签栏。对话就是主页、别的都是偶尔去，就把它们收进左边的抽屉。", "Three to five places people go every day: the system tab bar. When the conversation is home and the rest is occasional, put the rest in a drawer on the left.")}>
        <Phones shot="nav-home">
          <SystemShot light={tabsLight} dark={tabsDark} alt={t("系统标签栏：行程、收藏、消息、设置", "The system tab bar: trips, saved, messages, settings")} caption={t("系统标签栏（模拟器截图）", "The system tab bar (simulator)")} />
          <Phone height={846} label={t("左边的抽屉滑开，对话被推到右边", "The drawer is open and the conversation is pushed to the right")} caption={t("对话是主页：往右滑或点左上角，露出别的地方", "The conversation is home: swipe right, or press the corner, for the rest")}>
            <div className="absolute inset-y-0 left-0 flex w-[80%] flex-col gap-1 bg-sunken px-3 pt-[74px]">
              {[
                { icon: <Compass />, label: t("行程", "Trips"), n: "2" },
                { icon: <Star />, label: t("收藏", "Saved") },
                { icon: <Bell />, label: t("消息", "Messages"), n: "1" },
                { icon: <Settings />, label: t("设置", "Settings") },
              ].map((x) => (
                <span key={x.label} className="ios-body flex h-12 items-center gap-3.5 px-3 [&_svg]:size-[22px] [&_svg]:text-muted-foreground">
                  {x.icon}
                  <span className="flex-1">{x.label}</span>
                  <span className="ios-sub tabular text-muted-foreground">{x.n}</span>
                </span>
              ))}
              <span className="ios-foot px-3 pt-5 pb-1 font-medium text-muted-foreground">{t("最近的对话", "Recent")}</span>
              {[t("海边两天怎么排", "Two days by the sea"), t("露营的炉子怎么选", "Which camping stove")].map((x) => (
                <span key={x} className="ios-body flex h-11 items-center truncate px-3">
                  {x}
                </span>
              ))}
            </div>
            <div className="absolute inset-y-0 left-[80%] isolate w-full overflow-hidden rounded-l-[44px] border-l bg-background">
              <TopBar large back={<Glass><MenuIcon /></Glass>} title={t("助手", "Assistant")} />
              <Thread>{talk()}</Thread>
              <div className="absolute inset-0 z-[8] bg-scrim" />
            </div>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("系统抽屉", "System sheets")} note={t("盖在当前页上的只有这一种。往下拉、点 ✕ 都能关，抬头一个样。", "The only thing that covers a page. Pull it down or press ✕; every sheet has the same header.")}>
        <Phones shot="nav-sheet">
          <Phone label={t("按内容高的抽屉：改出发时间", "A sheet as tall as its content: change the time")} caption={t("一件小事：按内容高", "One small thing: as tall as its content")}>
            <Trips />
            <Sheet at={0.36} title={t("改出发时间", "Change the time")} actions={X_BUTTON}>
              <div className="flex flex-1 flex-col justify-between px-4 pt-2 pb-8">
                <div className="flex items-center justify-between rounded-[14px] bg-muted px-4 py-3.5">
                  <span className="ios-body">{t("周六", "Saturday")}</span>
                  <span className="ios-headline tabular">09:00</span>
                </div>
                <PlainButton primary>{t("改成这个时间", "Set this time")}</PlainButton>
              </div>
            </Sheet>
          </Phone>
          <Phone label={t("六成高的抽屉：一张列表，往上拉到满", "A sheet at 60%: a list, pull it up to full")} caption={t("一张列表：先开六成，往上拉到满", "A list: opens at 60%, pulls up to full")}>
            <Trips />
            <Sheet at={0.62} title={t("加到哪个行程", "Add to which trip")} actions={X_BUTTON}>
              <ListRow icon={<Clock3 />} title={t("海边两天", "Two days by the sea")} sub={t("周六出发", "Leaves Saturday")} />
              <ListRow icon={<Tent />} title={t("山里露营", "Camping in the hills")} sub={t("下周五", "Next Friday")} />
              <ListRow icon={<MapPin />} title={t("老城走一圈", "A walk in the old town")} sub={t("还没定日期", "No date yet")} />
              <ListRow icon={<Star />} title={t("看一场展", "See an exhibition")} sub={t("本月都行", "Any day this month")} last />
            </Sheet>
          </Phone>
          <Phone dark label={t("满高的抽屉：整段对话", "A full-height sheet: a whole conversation")} caption={t("一整件事（对话、网页）：直接满高", "A whole task (a conversation, a web page): full height")}>
            <Trips />
            <Sheet at={0.925} plain title={t("助手", "Assistant")} actions={X_BUTTON}>
              <Thread top={12}>{talk()}</Thread>
              <Composer />
            </Sheet>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("从抽屉里去别的页", "Going somewhere from a sheet")} note={t("去了就不回来的，先收抽屉再推开；看一眼就回来的，全屏盖在上面，返回还在抽屉里。抽屉上不叠抽屉。", "If you won't come back, the sheet closes first. If it's just a look, the page covers everything and going back lands in the sheet. Never a sheet on a sheet.")}>
        <div data-shot="nav-from-sheet" className="flex flex-col gap-8 p-2">
          <div className="flex flex-wrap items-start justify-center gap-5">
            <Phone {...small} cut="bottom" label={t("抽屉里点了去行程", "Pressing “open trips” in the sheet")} caption={t("去了不回来：在抽屉里点", "Leaving: press it in the sheet")}>
              <Trips />
              <Sheet at={0.7} plain title={t("助手", "Assistant")} actions={X_BUTTON}>
                <Thread top={12}>{talk()}</Thread>
              </Sheet>
            </Phone>
            <Step>
              <Phone {...small} cut="bottom" label={t("抽屉收起来", "The sheet closes")} caption={t("抽屉先收起来", "The sheet closes first")}>
                <Trips />
              </Phone>
            </Step>
            <Step>
              <Phone {...small} cut="bottom" label={t("新页面推开，返回是原来那页", "The new page pushes in, back is the page before")} caption={t("再推开一页，返回是行程", "Then the page. Back is Trips")}>
                <Place />
              </Phone>
            </Step>
          </div>
          <div className="flex flex-wrap items-start justify-center gap-5">
            <Phone {...small} cut="bottom" label={t("抽屉里点了一张卡", "Pressing a card in the sheet")} caption={t("看一眼：点那张卡", "A look: press the card")}>
              <Trips />
              <Sheet at={0.7} plain title={t("助手", "Assistant")} actions={X_BUTTON}>
                <Thread top={12}>{talk()}</Thread>
              </Sheet>
            </Phone>
            <Step>
              <Phone {...small} cut="bottom" label={t("页面全屏盖上", "The page covers the whole screen")} caption={t("全屏盖在抽屉上", "The page covers the sheet")}>
                <Place close />
              </Phone>
            </Step>
            <Step>
              <Phone {...small} cut="bottom" label={t("关掉后还在抽屉里原来的位置", "Closed, back in the sheet where you were")} caption={t("关掉，还在对话里原处", "Closed: still in the conversation")}>
                <Trips />
                <Sheet at={0.7} plain title={t("助手", "Assistant")} actions={X_BUTTON}>
                  <Thread top={12}>{talk()}</Thread>
                </Sheet>
              </Phone>
            </Step>
          </div>
        </div>
      </Example>

      <Example title={t("菜单和确认框", "Menus and confirmations")} note={t("从点的那个按钮旁边出来。第三张是反例：用 React Native 的 ActionSheet，系统不知道从哪弹，就摆在屏幕中间。", "They open beside the button. The third is what not to do: from React Native's ActionSheet the system can't tell where it came from, and puts it in the middle.")}>
        <Phones shot="nav-menu">
          <SystemShot light={menuLight} dark={menuDark} alt={t("从右上角按钮展开的系统菜单", "A system menu opening from the button in the corner")} caption={t("菜单：危险的单独一组，放最后", "Menu: the destructive one last, in its own group")} />
          <SystemShot light={confirmLight} dark={confirmDark} alt={t("从按钮上方弹出的确认框，问清空 3 个已结束的行程", "A confirmation pointing at its button: clear 3 past trips?")} caption={t("确认：标题是问句，按钮是动词加对象", "Confirm: a question, and a verb with its object")} />
          <SystemShot light={lostLight} dark={lostDark} alt={t("没有来源的操作表出现在屏幕正中间", "An action sheet without a source, in the middle of the screen")} caption={t("反例：没告诉系统从哪弹，跑到正中间", "Don't: no source given, so it lands in the middle")} />
        </Phones>
      </Example>

      <Example title={t("手势谁先谁后", "Which gesture wins")} note={t("右滑留给返回和侧边抽屉，列表的行只往左滑，横着滚的东西在自己那块地方优先。", "A swipe right belongs to going back or the drawer. Rows swipe left only. Whatever scrolls sideways wins inside its own area.")}>
        <div className="flex flex-wrap items-start justify-center gap-10">
          <div data-shot="nav-gestures" className="p-2">
            <Phone height={640} cut="bottom" label={t("同一页上的四种手势：右滑返回、竖着滚、图片横滚、行左滑", "Four gestures on one page: swipe right to go back, scroll, pictures sideways, a row to the left")}>
              <TopBar back={BACK} title={t("海边两天", "Two days by the sea")} />
              <div className="flex flex-1 flex-col gap-4 pt-[116px]">
                <Zone n={1} label={t("图片横着滚：这一块里它优先", "Pictures scroll sideways: they win here")}>
                  <div className="flex gap-1.5 px-4">
                    <Picture of="sea" style={{ width: 150, height: 150 }} />
                    <Picture of="dusk" style={{ width: 150, height: 150 }} />
                    <Picture of="town" style={{ width: 150, height: 150 }} />
                  </div>
                </Zone>
                <Zone n={2} label={t("行往左滑：露出操作", "A row to the left: its actions")}>
                  <div className="flex">
                    <ListRow className="-ml-[92px] min-w-full shrink-0" icon={<MapPin />} title={t("南边的长沙滩", "The long beach, south")} sub={t("一小时四十分", "1 h 40 min")} last />
                    <span className="ios-sub grid w-[92px] shrink-0 place-items-center bg-primary font-medium text-primary-foreground">{t("收藏", "Save")}</span>
                  </div>
                </Zone>
                <Zone n={3} label={t("其余地方往右滑：返回", "Anywhere else to the right: back")}>
                  <div className="ios-body flex flex-col gap-3 px-4 text-muted-foreground">
                    <p>{t("停车场在北口，傍晚六点关。沙滩上没有树荫，中午别去。", "Park at the north gate; it closes at six. There's no shade on the beach, so avoid noon.")}</p>
                  </div>
                </Zone>
              </div>
            </Phone>
          </div>
          <div className="min-w-0 flex-1 basis-80">
            <Spec
              rows={[
                [t("往右滑", "Swipe right"), t("返回上一页；在主页是打开侧边抽屉。行、卡片不许占用", "Go back; on the home page, open the drawer. Rows and cards may not take it")],
                [t("往左滑一行", "Row to the left"), t("露出这一行的操作；一个最常用的可以一滑到底", "Its actions; the most common one may run on a full swipe")],
                [t("图片、表格、代码", "Pictures, tables, code"), t("在自己那块里横滚，到头了也不拉出抽屉", "Scroll sideways in their area, and never pull the drawer at their end")],
                [t("要横着拖的（曲线、3D）", "Things dragged sideways (curves, 3D)"), t("包一层，横着起手归它，竖着起手还是滚页面", "Wrapped: a sideways start is theirs, a vertical one still scrolls")],
                [t("在抽屉里往下拉", "Pull down in a sheet"), t("列表在顶上时关抽屉。所以抽屉里不放下拉刷新", "Closes it when the list is at its top. So no pull-to-refresh in a sheet")],
              ]}
            />
          </div>
        </div>
      </Example>

      <Example title={t("要和不要", "Do and don't")} canvas="none">
        <Rules
          dos={[
            t("每个手势都有一个按钮能做同样的事", "Give every gesture a button that does the same"),
            t("抽屉里的报错写在抽屉里，全局提示会被它盖住", "Write a sheet's errors in the sheet: a global toast is under it"),
            t("松手那一帧就接着手指的速度走", "Pick up the finger's speed on the frame it lets go"),
          ]}
          donts={[
            t("自己写返回手势：不跟手，也不能反悔", "A home-made back gesture: it won't follow the finger or change its mind"),
            t("自己画弹层，或用 React Native 的 Modal 当抽屉", "Hand-drawn overlays, or React Native's Modal as a sheet"),
            t("不常用的功能也占一个标签", "A tab for something people rarely open"),
          ]}
        />
      </Example>
    </DocPage>
  )
}

/** One area of the drawn page, outlined and numbered. */
function Zone({ n, label, children }: { n: number; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className={cn("overflow-hidden border-y-2 border-dashed border-info", n === 1 && "py-2")}>{children}</div>
      <span className="ios-foot flex items-center gap-1.5 px-4 font-medium text-info">
        <span className="grid size-5 place-items-center rounded-full bg-info-subtle">{n}</span>
        {label}
      </span>
    </div>
  )
}

