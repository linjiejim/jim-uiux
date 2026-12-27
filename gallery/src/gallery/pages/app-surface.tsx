import { DocPage, Example, Rules, Spec } from "../doc"
import { t } from "../i18n"
import { DemoPhone } from "../phone/demo"
import { AsPage, Phones } from "../phone/frame"
import { OsSwitch, useOs } from "../phone/platform"

const many = 0.53

export function AppSurfacePage() {
  const ios = useOs() === "ios"
  return (
    <DocPage
      title={t("手机 · 界面", "Mobile · Surfaces")}
      lead={t("页头和屏幕两头、列表、状态、字号、主题、提示。每台手机都能操作。", "Page tops and the screen's two ends, lists, states, text size, themes, messages. Every phone works.")}
      info={t(
        <p>和网页一样的规则（五种状态、撤销还是确认、文案、版本更新）不在这里重复，文档里给了链接，这里只写手机上不同的地方。</p>,
        <p>Rules shared with the web (the five states, undo or confirm, copy, updates) aren't repeated; the doc links to them. This page is about what differs on a phone.</p>,
      )}
      source="references/mobile/surface.md"
    >
      <OsSwitch />
      <Example title={t("页头和屏幕两头", "Page tops and the screen's two ends")} note={ios ? t("内容铺到屏幕边，顶上渐隐，不画整条底色和分隔线。页头一直在，不随滚动收起。", "Content runs to the screen's edges and fades at the top, with no solid strip and no line. The page's top stays; it doesn't fold as you scroll.") : t("内容铺到屏幕边，从状态栏和手势条后面过。页头是实色，一滚动就换一档底色，不画分隔线，也不收起。", "Content runs to the screen's edges, behind the status and gesture bars. The top bar is solid and takes a tone once scrolled: no line, and it doesn't fold.")}>
        <Phones shot="ui-edges">
          <DemoPhone preset={{ scroll: 60 }} label={t("列表滚了一点，页头还在原位，内容从底部导航后面过", "A list scrolled a little: the top stays, content passes behind the bottom bar")} caption={t("往下滚：标题和按钮还在原位", "Scrolled: title and buttons stay where they were")} />
          <DemoPhone start={{ pages: [{ name: "trip", props: { id: "sea" } }, { name: "packing" }] }} label={t("二级页：返回和标题固定，主要操作固定在底部", "A pushed page: back and title stay, the main action sits at the bottom")} caption={t("二级页：最要紧的一个操作固定在底部", "A pushed page: its one main action sits at the bottom")} />
        </Phones>
      </Example>

      <Example title={t("列表", "Lists")} note={t("左滑露出操作，一滑到底直接做最外面那个；长按是同样几项。做完那一行收起，提示里能撤销。", "Swipe left for a row's actions, all the way for the outermost one; a long press offers the same. The row folds away and the message offers undo.")}>
        <Phones shot="ui-list">
          <DemoPhone height={600} preset={{ swiped: "camp", long: true }} label={t("一行往左滑开，露出收藏和归档", "A row swiped open: save and archive")} caption={t("左滑：常用的放最外面", "Swipe left: the common one outermost")} />
          <DemoPhone height={600} dark preset={{ gone: ["camp"] }} start={{ note: { text: t("已归档「山里露营」", "Archived “Camping in the hills”"), undo: true } }} label={t("归档后那一行收起，提示带撤销", "The archived row folds away; a message offers undo")} caption={ios ? t("提示从顶上来，带撤销", "The message comes from the top, with undo") : t("提示在底部导航上面，带撤销", "The message sits above the bottom bar, with undo")} />
        </Phones>
      </Example>

      <Example title={t("加载、空、出错", "Loading, empty, failed")} note={t("有旧内容就一直留着。读取失败分两种：还没内容，就地说并给重试；已经有内容，弹一条提示就够。", "Keep old content if there is any. A failed load comes in two kinds: with nothing yet, say so in place with a retry; with content on screen, a short message is enough.")}>
        <Phones shot="ui-states">
          <DemoPhone scale={many} preset={{ trips: "loading" }} label={t("加载中：静态骨架", "Loading: a still skeleton")} caption={t("第一次加载", "First load")} />
          <DemoPhone scale={many} preset={{ trips: "empty" }} label={t("空：还没有行程，给一个新建按钮", "Empty: no trips yet, with a way to make one")} caption={t("空：下一步做什么", "Empty: what to do next")} />
          <DemoPhone scale={many} preset={{ trips: "failed" }} label={t("出错：没连上，给重试", "Failed: no connection, with a retry")} caption={t("出错，还没有内容", "Failed, with nothing to show")} />
          <DemoPhone scale={many} start={{ note: { text: t("没刷新成，这是 09:20 的", "Couldn't refresh. From 09:20") } }} label={t("刷新失败：旧内容还在，一条提示", "Refresh failed: the old list stays, with a message")} caption={t("出错，旧内容留着", "Failed, the old list stays")} />
        </Phones>
      </Example>

      <Example title={t("字号", "Text size")} note={t("App 里的字号设置乘在系统字号上。放大后标题折行，数字那一列不折、不被挤没。在「设置」标签里能换。", "The app's own setting multiplies the system's. Enlarged, titles wrap; the column of numbers neither wraps nor disappears. Change it under Settings.")}>
        <Phones shot="ui-type">
          <DemoPhone height={600} preset={{ long: true }} label={t("行程列表，标准字号", "The trips at the standard size")} caption={t("标准", "Standard")} />
          <DemoPhone height={600} preset={{ long: true }} start={{ look: { text: 1.35 } }} label={t("行程列表，特大字号", "The trips at the largest size")} caption={t("特大：标签栏跟系统，不跟这里", "Largest: the tab bar follows the system, not this")} />
        </Phones>
      </Example>

      <Example title={t("主题", "Themes")} note={t("同一个骨架换颜色、圆角、字体。页面只认语义名，不写「如果是某套外观」。", "One skeleton, different colours, corners and type. Pages know meanings only, never “if this look, then…”.")}>
        <Phones shot="ui-themes">
          <DemoPhone scale={many} label={t("默认外观", "The default look")} caption={<AsPage light={t("默认，浅色", "Default, light")} dark={t("默认，跟着页面", "Default, as the page")} />} />
          <DemoPhone scale={many} dark label={t("默认外观，深色", "The default look, dark")} caption={t("默认，深色", "Default, dark")} />
          <DemoPhone scale={many} start={{ look: { skin: "press" } }} label={t("纸刊主题", "The Press skin")} caption={t("纸刊", "Press")} />
          <DemoPhone scale={many} start={{ look: { skin: "candy" } }} label={t("软糖主题", "The Candy skin")} caption={t("软糖", "Candy")} />
        </Phones>
      </Example>

      <Example title={t("更新和通知", "Updates and notifications")} note={t("新版本准备好了说一声，重启由人点。要通知权限之前，先在用得上的地方说清为什么；点了「打开通知」，系统才问。", "A new version says it's ready; the person restarts. Before asking for notifications, say why, in the place where they'd help; the system asks only after a yes.")}>
        <Phones shot="ui-messages">
          <DemoPhone height={600} preset={{ update: true }} label={t("底部一条：新版本准备好了，重启应用", "A bar at the bottom: a new version is ready, restart")} caption={t("更新：一直留着，也能先不管", "Update: it stays, and can be waved away")} />
          <DemoPhone height={600} start={{ tab: "messages" }} label={t("消息页里说明为什么要通知，再给打开按钮", "The messages page says why, then offers the button")} caption={t("通知：先说用处，点了才弹系统的询问", "Notifications: the reason first, the system's question after a yes")} />
        </Phones>
      </Example>

      <Example title={t("尺寸", "Sizes")}>
        <Spec
          rows={[
            [t("页边距", "Page edge"), t("16，抽屉和页面一样", "16, in pages and sheets alike")],
            [t("圆角", "Corners"), ios ? t("卡片 20，输入框和小框 14，缩略图 10；胶囊是高的一半。都用连续圆角", "Cards 20, fields and small boxes 14, thumbnails 10; capsules half their height. Continuous corners throughout") : t("卡片 20，输入框 14，缩略图 10；弹层和对话框 28，菜单和悬浮按钮 16", "Cards 20, fields 14, thumbnails 10; sheets and dialogs 28, menus and the floating button 16")],
            [t("点按", "Touch"), ios ? t("至少 44 × 44，圆按钮整个圆都能点", "At least 44 × 44; the whole of a round button takes the tap") : t("至少 48 × 48，图标 24", "At least 48 × 48, icons 24")],
            [t("提示条", "Messages"), ios ? t("从顶上出来，4 秒；带撤销的 8 秒。点一下或往上推就走", "From the top, 4 s; 8 s with undo. A tap or a push up sends it away") : t("在底部导航上面，4 秒；带撤销的 8 秒。往下推就走", "Above the bottom bar, 4 s; 8 s with undo. A push down sends it away")],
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
            ios ? t("毛玻璃铺在内容上：它只给浮着的控件", "Glass under content: it's for controls that float") : t("在安卓上仿 iOS 的毛玻璃", "Imitating iOS's glass on Android"),
            t("一打开 App 就要通知权限", "Asking for notifications at first launch"),
            t("同一页有两处在算安全区", "Two places on one page both adding the safe area"),
          ]}
        />
      </Example>
    </DocPage>
  )
}
