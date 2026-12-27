import { DocPage, Example, Spec } from "../doc"
import { t } from "../i18n"
import { Phones } from "../phone/frame"
import { DemoPhone } from "../phone/demo"

export function AppOverviewPage() {
  return (
    <DocPage
      title={t("手机 App", "Mobile apps")}
      lead={t("同一个演示 App，一台 iPhone，一台安卓。都能点、能滑、能打字：规则一样，控件各用各的。", "One demo app, on an iPhone and on Android. Press, swipe and type on both: the rules are the same, the controls are each platform's own.")}
      info={t(
        <p>手机是网页画的，颜色跟着左下角的主题走，内容全是编的。做法、理由、坑和 Expo / React Native 的写法在文档里。</p>,
        <p>The phones are drawn in HTML, their colours follow the theme, and everything in them is made up. How, why, pitfalls and the Expo / React Native side are in the docs.</p>,
      )}
      source="references/mobile/README.md"
    >
      <Example
        title={t("拿起来试", "Try them")}
        note={t("点一下就进去；鼠标拖着滑，手指也行。键盘按回车进入，Esc 一层层退出来。", "Press one to go in, and drag to swipe, with a mouse or a finger. From the keyboard: Enter goes in, Esc comes back out a layer at a time.")}
      >
        <Phones shot="overview">
          <DemoPhone os="ios" label={t("iPhone 上的演示 App", "The demo app on an iPhone")} caption="iPhone" height={780} scale={0.84} />
          <DemoPhone os="android" label={t("安卓上的演示 App", "The demo app on Android")} caption={t("安卓", "Android")} height={780} scale={0.84} />
        </Phones>
      </Example>

      <Example title={t("可以试这些", "Things to try")}>
        <Spec
          rows={[
            [t("打开一个行程", "Open a trip"), t("iPhone 从页面任何地方往右滑返回；安卓从左右两边往里滑，松手前先看到要回哪", "On the iPhone, swipe right from anywhere to go back. On Android, from either edge: you see where it leads before letting go")],
            [t("一行往左滑", "Swipe a row left"), t("露出收藏和归档，一滑到底直接归档，提示里能撤销。长按是同样两项", "Save and archive appear; all the way archives it, with undo. A long press offers the same two")],
            [t("右上角的 ⋯", "⋯ at the top right"), t("菜单从按钮旁边出来；「清空」再问一句：iPhone 在按钮旁边问，安卓在屏幕中间问", "The menu opens by the button. Clearing asks first: beside the button on the iPhone, in the middle on Android")],
            [t("右下角的助手", "The assistant, lower right"), t("带着这一页弹出来。点输入框，键盘起来；用键盘上面那排现成的话问，回答整条出现", "It comes up knowing the page. Press the field and the keyboard rises; ask with one of its ready lines, and the answer appears whole")],
            [t("行程里的图片", "A trip's pictures"), t("横着滑只滚图片，不会返回；点开左右翻，往下拉收起", "Swiping there scrolls the pictures and never goes back; open one, swipe through, pull down to put it away")],
            [t("设置", "Settings"), t("换字号、深色和主题，看哪些地方会挤", "Change the text size, dark, and the theme, and see what gets tight")],
          ]}
        />
      </Example>

      <Example title={t("两个平台不一样的地方", "Where the platforms differ")} note={t("其余都一样：什么时候用哪种弹层、什么要确认、文案、状态。", "Everything else is shared: which layer when, what asks first, the words, the states.")}>
        <Spec
          rows={[
            [t("返回", "Going back"), t("iPhone：右滑，左上角 ‹。安卓：系统返回，先收键盘、菜单、弹层，再退页面", "iPhone: swipe right, or ‹. Android: the system's back, which takes away keyboard, menu and sheet before the page")],
            [t("材质", "Material"), t("iPhone 浮着的控件是玻璃。安卓是实色，页头滚动后换一档底色", "The iPhone's floating controls are glass. Android's are solid; its top bar takes a tone once scrolled")],
            [t("底部导航", "Bottom bar"), t("iPhone 悬浮的胶囊。安卓整条贴底，选中的有药丸底", "A floating capsule; on Android a full-width bar with a pill behind the current icon")],
            [t("弹层", "Sheets"), t("iPhone 半高时四边离开屏幕，抬头有 ✕。安卓贴着底，点外面或返回关", "On the iPhone a partial one floats off the edges and has ✕. On Android it stands on the bottom; press outside or go back")],
            [t("提示条", "Messages"), t("iPhone 从顶上来。安卓在底部导航上面", "From the top on the iPhone; above the bottom bar on Android")],
            [t("按下去", "Pressing"), t("iPhone 变淡或变底色。安卓从手指处荡开一圈", "The iPhone dims or fills. Android ripples from the finger")],
            [t("字号、点按区", "Type, touch"), t("iPhone 正文 17，至少 44。安卓正文 16，至少 48", "iPhone: 17 body, 44 at least. Android: 16 body, 48 at least")],
          ]}
        />
      </Example>
    </DocPage>
  )
}
