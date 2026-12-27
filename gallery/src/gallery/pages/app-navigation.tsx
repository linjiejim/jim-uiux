import { DocPage, Example, Rules, Spec } from "../doc"
import { t } from "../i18n"
import { DemoPhone } from "../phone/demo"
import { Phones } from "../phone/frame"
import { OsSwitch, useOs } from "../phone/platform"
import { SystemShot } from "../phone/system-shot"
import menuLight from "../../../../references/mobile/images/system-menu.webp"
import menuDark from "../../../../references/mobile/images/system-menu-dark.webp"
import confirmLight from "../../../../references/mobile/images/system-confirm.webp"
import confirmDark from "../../../../references/mobile/images/system-confirm-dark.webp"
import lostLight from "../../../../references/mobile/images/system-no-source.webp"
import lostDark from "../../../../references/mobile/images/system-no-source-dark.webp"

const sea = { name: "trip", props: { id: "sea" } }

export function AppNavigationPage() {
  const ios = useOs() === "ios"
  return (
    <DocPage
      title={t("手机 · 导航和手势", "Mobile · Navigation")}
      lead={t("标签栏、系统抽屉、菜单、返回。能用系统的就用系统的，自己只定什么时候用哪一样。每台手机都能操作。", "Tab bar, system sheets, menus, going back. Use the system's own wherever there is one; decide only when to use which. Every phone works.")}
      info={t(
        <p>手机是网页画的。「真实的系统控件」那几张是 iOS 26.5 模拟器截图，内容是演示数据。安卓的尺寸按 Material 组件的源码，没有在真机上对照。</p>,
        <p>The phones are drawn in HTML. The ones under “The real controls” are iOS 26.5 simulator screenshots with sample data in Chinese. Android's measurements follow the Material components' source; they haven't been compared on a device.</p>,
      )}
      source="references/mobile/navigation.md"
    >
      <OsSwitch />
      <Example title={t("首页怎么分", "What the first screen is")} note={t("有 3–5 个常去的地方，用系统标签栏。对话就是主页、别的都是偶尔去，就把它们收进左边的抽屉。", "Three to five places people go every day: the system tab bar. When the conversation is home and the rest is occasional, put the rest in a drawer on the left.")}>
        <Phones shot="nav-home">
          <DemoPhone label={t("底部标签栏：行程、收藏、消息、设置", "A tab bar: trips, saved, messages, settings")} caption={ios ? t("标签栏：悬浮的一条，内容从它后面过", "Tab bar: it floats, content passes behind") : t("底部导航：整条贴底，选中的有药丸底", "Navigation bar: along the bottom, a pill behind the current icon")} />
          <DemoPhone preset={{ home: "chat", drawer: true }} start={{ drawer: true }} label={t("左边的抽屉滑开，对话被推到右边", "The drawer is open and the conversation is pushed to the right")} caption={t("对话是主页：往右滑或点菜单，露出别的地方", "The conversation is home: swipe right, or press the menu, for the rest")} />
        </Phones>
      </Example>

      <Example title={t("系统抽屉", "System sheets")} note={ios ? t("盖在当前页上的只有这一种。往下拉、点 ✕ 都能关，抬头一个样。", "The only thing that covers a page. Pull it down or press ✕; every sheet has the same header.") : t("盖在当前页上的只有这一种。往下拉、点外面、返回都能关；满高的留一个 ✕，因为没有「外面」可点。", "The only thing that covers a page. Pull it down, press outside, or go back. A full one keeps a ✕: there is no outside left to press.")}>
        <Phones shot="nav-sheet">
          <DemoPhone start={{ pages: [sea], sheet: { name: "time", props: { id: "sea" }, at: "fit" } }} label={t("按内容高的抽屉：改出发时间", "A sheet as tall as its content: change the time")} caption={t("一件小事：按内容高", "One small thing: as tall as its content")} />
          <DemoPhone start={{ sheet: { name: "pick", at: 0.62, grows: true } }} label={t("六成高的抽屉：一张列表，往上拉到满", "A sheet at 60%: a list, pull it up to full")} caption={t("一张列表：先开六成，往上拉到满", "A list: opens at 60%, pulls up to full")} />
          <DemoPhone dark start={{ sheet: { name: "chat", props: { full: true }, at: 0.925 } }} label={t("满高的抽屉：整段对话", "A full-height sheet: a whole conversation")} caption={t("一整件事（对话、网页）：直接满高", "A whole task (a conversation, a web page): full height")} />
        </Phones>
      </Example>

      <Example title={t("从抽屉里去别的页", "Going somewhere from a sheet")} note={t("点「去收拾东西」：去了就不回来，先收抽屉再推开。点「长沙滩」：看一眼就回来，全屏盖在上面，关掉还在抽屉里。抽屉上不叠抽屉。", "Press “Go and pack”: you won't come back, so the sheet closes first. Press “The long beach”: it's just a look, so the page covers everything and closing it lands you back in the sheet. Never a sheet on a sheet.")}>
        <Phones>
          <DemoPhone start={{ sheet: { name: "links", at: 0.66 } }} label={t("抽屉里有两个去处：看一眼的卡片，和去了不回来的按钮", "A sheet with two ways out: a card to look at, and a button that leaves")} caption={t("两种去法都在这一张里", "Both ways are in this one")} />
        </Phones>
      </Example>

      <Example title={t("菜单和确认框", "Menus and confirmations")} note={ios ? t("都从点的那个按钮旁边出来。标题是问句，按钮是动词加对象。", "Both open beside the button. The title is a question, the button a verb with its object.") : t("菜单从按钮旁边出来；确认在屏幕中间，两个文字按钮靠右。标题是问句，按钮是动词加对象。", "The menu opens beside its button; the question is asked in the middle, two text buttons at the right. The title is a question, the button a verb with its object.")}>
        <Phones shot="nav-menu">
          <DemoPhone preset={{ open: "more" }} label={t("从右上角按钮展开的菜单", "A menu opening from the button in the corner")} caption={t("菜单：危险的单独一组，放最后", "Menu: the destructive one last, in its own group")} />
          <DemoPhone preset={{ open: "clear" }} label={t("确认框：清空 3 个已结束的行程", "A confirmation: clear 3 past trips?")} caption={ios ? t("确认：在按钮旁边问", "Confirm: asked beside the button") : t("确认：在中间问，点外面等于取消", "Confirm: asked in the middle; pressing outside cancels")} />
        </Phones>
      </Example>

      {ios && (
        <Example title={t("真实的系统控件", "The real controls")} note={t("模拟器截图。第三张是反例：用 React Native 的 ActionSheet，系统不知道从哪弹，就摆在屏幕中间。", "Simulator screenshots. The third is what not to do: from React Native's ActionSheet the system can't tell where it came from, and puts it in the middle.")}>
          <Phones shot="nav-menu-system">
            <SystemShot light={menuLight} dark={menuDark} alt={t("从右上角按钮展开的系统菜单", "A system menu opening from the button in the corner")} caption={t("系统菜单", "System menu")} />
            <SystemShot light={confirmLight} dark={confirmDark} alt={t("从按钮上方弹出的确认框，问清空 3 个已结束的行程", "A confirmation pointing at its button: clear 3 past trips?")} caption={t("系统确认框，指着触发它的按钮", "The system's confirmation, pointing at its button")} />
            <SystemShot light={lostLight} dark={lostDark} alt={t("没有来源的操作表出现在屏幕正中间", "An action sheet without a source, in the middle of the screen")} caption={t("反例：没告诉系统从哪弹，跑到正中间", "Don't: no source given, so it lands in the middle")} />
          </Phones>
        </Example>
      )}

      <Example title={ios ? t("手势谁先谁后", "Which gesture wins") : t("返回和手势", "Going back, and gestures")} note={ios ? t("在这台上试：图片那一条横着滑只滚图片；别处往右滑是返回，跟手，拖回去就取消。", "Try it here: swiping along the pictures only scrolls them; to the right anywhere else goes back, following the finger, and dragging back cancels.") : t("在这台上试：从左右两边往里滑是返回，松手前页面先缩一下，看得到要回哪；拖回去就取消。图片那一条横着滑只滚图片。", "Try it here: swipe in from either edge to go back. The page shrinks first, to show where it leads; drag back to cancel. Along the pictures, a swipe only scrolls them.")}>
        <div className="flex flex-wrap items-start justify-center gap-10">
          <div data-shot="nav-gestures" className="p-2">
            <DemoPhone start={{ pages: [sea] }} label={t("行程详情：图片横滚，别的地方返回", "A trip: pictures scroll sideways, everywhere else goes back")} />
          </div>
          <div className="min-w-0 flex-1 basis-80">
            <Spec
              rows={[
                ios
                  ? [t("往右滑", "Swipe right"), t("返回上一页；在主页是打开侧边抽屉。行、卡片不许占用", "Go back; on the home page, open the drawer. Rows and cards may not take it")]
                  : [t("从两边往里滑", "In from an edge"), t("系统的返回，一次收一层：键盘、菜单、弹层、页面。别的手势都让出最边上那一条", "The system's back, one layer at a time: keyboard, menu, sheet, page. Everything else keeps off the very edge")],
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
            ios ? t("自己写返回手势：不跟手，也不能反悔", "A home-made back gesture: it won't follow the finger or change its mind") : t("返回键直接退出 App，而键盘或弹层还开着", "Back leaving the app while a keyboard or a sheet is still open"),
            t("用 React Native 的 Modal 当抽屉", "React Native's Modal as a sheet"),
            t("不常用的功能也占一个标签", "A tab for something people rarely open"),
          ]}
        />
      </Example>
    </DocPage>
  )
}
