# 手机 · 导航和手势

规则两个平台通用，写了「安卓」的那一行是安卓上不一样的地方。图的说明和来源见 [README.md](README.md)；能操作的在 https://design.linjiejim.com/#/app-navigation 。

## 首页怎么分

![左：底部标签栏；右：对话是主页，往右滑露出左边的抽屉](images/nav-home.webp)

[安卓](images/nav-home-android.webp)

- 用标签栏：有 3–5 个并列的地方，每天都会去。用系统的，图标下面带字。
- 用侧边抽屉：对话就是主页，别的都是偶尔去。抽屉里每个去处右边写一个最要紧的数字，没有就不写；下面是最近几条。
- 不常用的功能不占标签，收进抽屉或设置。
- 从抽屉或主页推开的页，返回时抽屉还是原来的样子。
- 点通知、点链接进来，盖着的抽屉和弹层先让开。
- 安卓：底部导航是整条贴底的实色栏，高 64 加手势条，图标下面带字，选中的图标后面有一块 56 × 32 的药丸底。`NativeTabs` 默认跟壁纸取色，要自己给底色、药丸色和角标色。
- 坑：
  - 侧边抽屉松手那一帧，就要在 UI 线程接着手指的速度走，状态随后再告诉 React。先 `setState` 再起动画，会空等一次重画，对话页能等 200 毫秒。
  - 抽屉用不过冲的弹簧，宽 80%，露出来的那一条原页面点了就收。
  - 换整套主题时，系统标签栏变了颜色却不重新排字，标签会掉下去半截。给它一个随主题变的 `key`，整条重建。
- 写法：标签栏 `NativeTabs`（`expo-router/native-tabs`）；侧边抽屉 `ReanimatedDrawerLayout`（gesture-handler），`DrawerType.SLIDE`。
- 网页版的手机底部标签栏见 `patterns/layout.md`。

## 系统抽屉

![三台手机：按内容高的一件小事；六成高的列表；满高的整段对话](images/nav-sheet.webp)

[深色](images/nav-sheet-dark.webp) · [安卓](images/nav-sheet-android.webp)

- 用在：盖在当前页上的一切。选一项、改一个值、看一张列表、说几句话。
- 高度按内容分三种：一件小事按内容高；一张列表先开六成，往上拉到满；一整件事（对话、网页）直接满高。
- 抬头一个样：左边标题（20，700），右边最多一个自己的操作，最右是 ✕。操作多了收进 ⋯。
- 关法：往下拉、点 ✕，两种都行。写了没保存的，先问一句。
- 安卓：贴着屏幕底边，顶角 28，把手 32 × 4，实色底。点外面、往下拉、返回都能关，所以不放 ✕；满高的留一个，因为没有外面可点。
- 坑：
  - 安卓的系统抽屉可能不给键盘让位，一个应用里输入框被排到屏幕外，键盘弹起还盖住它。有输入框的抽屉在安卓上先试这一条，不行就用 JS 画一个底部面板（`transparentModal` 加 `KeyboardAvoidingView`），别的照用系统的。
  - 抽屉里直接放列表，系统会把它拉满整个抽屉，盖住上面的抬头，有时还一片空白、点不动。最外面包一个 `<View collapsable={false} style={{ flex: 1 }}>`。
  - 抽屉里不放下拉刷新，它会吃掉「往下拉关掉」。内容让数据自己更新。
  - 全局提示条在抽屉下面，被盖住。抽屉里的报错写在抽屉里；提示条要放进自己的窗口（`FullWindowOverlay`）才盖得过抽屉。
  - 抽屉是单独一层，里面的滑动行要有自己的 `GestureHandlerRootView`。
  - 抽屉半高时，iOS 26 让它四边离开屏幕一点、底是玻璃；拉满才贴边。给了实色背景就没有玻璃。真实样子见 [system-sheet.webp](images/system-sheet.webp)、[深色](images/system-sheet-dark.webp)。
- 写法：路由上写 `presentation: "formSheet"`、`sheetGrabberVisible: true`、`sheetAllowedDetents: "fitToContents"` 或 `[0.6, 1]`；列表类加 `sheetExpandsWhenScrolledToEdge: true`。不用 React Native 的 `<Modal>`，不用 JS 画的抽屉。
- 桌面和网页的弹层见 `patterns/overlays.md`。

## 从抽屉里去别的页

![上一排：去了不回来，抽屉先收起再推开，返回是原来那页；下一排：看一眼，全屏盖上，关掉还在抽屉里](images/nav-from-sheet.webp)

- 去了就不回来（开始做一件事、换到另一个地方）：先收抽屉，再在下面那一页上推开。返回是原来那一页。
- 看一眼就回来（点开一张卡、看一条详情）：全屏盖在抽屉上，关掉还在抽屉里原来的位置。
- 抽屉自己有几层（一个项目里的几条事项）：在抽屉里推开。
- 坑：
  - 收抽屉的动画没走完就推新页，新页会叠在抽屉上，或者干脆没反应。收起后等 350 毫秒左右再推。
  - 从抽屉里推开的页不写 `presentation`，系统会当成又一层卡片，顶上多一截空白。看一眼的那种写 `fullScreenModal`。
  - 要去的那页本来就在底下，收起来就到了，别再推一份：`router.dismissTo()`。

## 菜单和确认框

![左：从右上角按钮展开的菜单；右：在按钮旁边问的确认框](images/nav-menu.webp)

[深色](images/nav-menu-dark.webp) · [安卓](images/nav-menu-android.webp)

iPhone 上真实的系统控件（模拟器截图），第三张是反例，操作表跑到了屏幕正中间：

![三张模拟器截图：系统菜单；从按钮上方弹出的确认框；没有来源的操作表在屏幕正中间](images/nav-menu-system.webp)

[深色](images/nav-menu-system-dark.webp)

- 选项、更多操作：系统菜单，从按钮旁边展开。危险的单独一组，标红，放最后。
- 确认：挂在触发它的按钮上，从旁边弹出。标题是问句，写清是什么、几个；按钮是动词加对象。
- 没有按钮可挂的（左滑之后、系统回来的结果）：用系统 Alert。
- 只要一行字（改名）：系统的输入框 `Alert.prompt`。安卓没有这个，画一个带输入框的弹窗。
- 安卓：菜单一样从按钮旁边展开，圆角 16，每行 48。确认用对话框，在屏幕中间，圆角 28，标题 24，右下角两个文字按钮，点外面等于取消。选项多、每项要一行说明时，从底部弹一块面板也行。
- 什么要确认、什么直接做再给撤销，见 `patterns/overlays.md` 和 `patterns/feedback.md`。
- 坑：
  - React Native 的 `ActionSheetIOS` 在 iPhone 上不告诉系统从哪弹，iOS 26 起就摆在屏幕中间，离手指很远。
  - 菜单的图标用 `systemImage` 给，能点的只有图标本身，⋯ 只有 17 × 6，点在圆圈别处没反应，像是要点两次。把和圆一样大的图标当成菜单的 `label`。
  - 包小控件的 `Host` 要写 `ignoreSafeArea="all"`，不然它会自己躲状态栏和键盘，第一次布局时偏到别处，退出再进又好了。整页的 SwiftUI 表单除外。
- 写法：iPhone 用 `@expo/ui/swift-ui` 的 `Menu`、`ConfirmationDialog`。这个包在安卓上没有实现，要另给一份同名的控件，见 [android.md](android.md)「一份页面，两套控件」。

```tsx
<Host matchContents ignoreSafeArea="all">
  <Menu
    label={<Image systemName="ellipsis" modifiers={[frame({ width: 44, height: 44 }), contentShape(shapes.circle())]} />}
    modifiers={[accessibilityLabel("更多")]}
  >
    <Button label="改名" systemImage="pencil" onPress={rename} />
    <Section>
      <Button label="删除行程" systemImage="trash" role="destructive" onPress={remove} />
    </Section>
  </Menu>
</Host>
```

## 返回

- 推开的页一律用系统的返回。
- iPhone：右滑。iOS 26 起从页面任何地方起手都行，跟手，拖回去就取消。
- 安卓：从左右两边往里滑，或者按返回键。一次只收一层，顺序是键盘、菜单和确认框、弹层、推开的页、侧边抽屉，最后才离开 App。松手前先看到要回哪，见 [android.md](android.md)「返回」。
- 不自己写手势代替它：不跟手，不能反悔，每一层栈里还要各写一遍。
- 左上角总有返回按钮，iPhone 44 见方，安卓 48。
- 不想让人一滑就退出去的页（正在进行的一件事、整页拖动的画布）关掉手势（`gestureEnabled: false`），这时按钮更不能少。

## 手势谁先谁后

![行程详情：图片一条横着滚，别的地方往右滑返回](images/nav-gestures.webp)

[安卓](images/nav-gestures-android.webp)

| 手势 | 归谁 |
| --- | --- |
| 往右滑（iPhone） | 返回上一页；在主页是打开侧边抽屉。行和卡片不许占用，收着的行碰到右滑要放手 |
| 从左右边缘往里滑（安卓） | 系统的返回。别的手势都让出最边上那一条 |
| 往左滑一行 | 露出这一行的操作，见 [surface.md](surface.md)「列表」 |
| 图片、表格、代码的横滚 | 在自己那块里优先，滚到头了也不拉出抽屉 |
| 要横着拖的内容（能划着看的曲线、3D） | 横着起手归它，竖着起手照常滚页面 |
| 在抽屉里往下拉 | 列表在顶上时关抽屉 |

- 为什么：右滑是系统的语言，用户在哪个 App 里都这么返回。一个方向只干一件事，手指才不用想。
- 手势都是捷径，同样的操作在按钮、⋯ 或详情里都有。
- 坑：
  - 系统的整页右滑会抢走页面里的横向拖动：把曲线往右拖，页面退出去了；拖斜一点，页面还跟着滚。横着滚的 `ScrollView` 系统自己会让，不用管；自己画的要处理。
  - 安卓上，手指竖着滑列表时稍微偏一点，行的横滑手势会把滚动打断。行所在的列表和下拉刷新都换成 gesture-handler 的那一份，竖着滑的归列表，直到松手。
  - 手指往上下偏一点仍然算横滑。拇指划出来是一段弧，`failOffsetY` 给到 14 左右。
- 写法：
  - 只在左边缘返回：`fullScreenGestureEnabled: false`，适合整页都要横拖的页。
  - 只有一块要横拖：用一个原生的小容器包住它，里面放一个不做事的拖动手势，让返回和页面滚动都等它认输；竖着起手它马上认输。
  - 侧边抽屉里的横滚：用 gesture-handler 的 `ScrollView`，传 `block={抽屉的手势}`。
