# 布局与导航

本文管外壳、页面宽度、页头和区块。页面里面怎么排（概览、详情页、分栏、分步表单、看板、卡片网格……）见 `page-layouts.md`。

## 应用外壳（AppShell）

- 侧栏宽 240，可以收起到 56（只显示图标）。收起状态会被记住，不会因为窗口变窄自动改变。
- 侧栏用 `sunken` 底，右边一条细线。导航项高 30（触屏上 40），图标 16 + 文字 14。
- 当前项：`pressed` 填充 + 全对比文字 + 字重 500。不加竖条、不加强调色、不加描边。
- 分组标题 12px，用 `faint-foreground`。
- 侧栏底部放账户和设置入口。
- md 以下：顶部一条 48 高的栏（☰ + 产品名），侧栏变成从左边滑出的抽屉，点抽屉里的任何链接后自动收起（新标签打开的除外）。
- 谁来滚动（`scroll`）：
  - 工具类应用（后台、编辑器、桌面应用）只滚主区域（默认 `inside`），外壳像一个固定的窗口。
  - 内容型网站（课程、文档、长文）整页滚动（`document`），侧栏和手机顶栏吸住。手机上地址栏能收起、点状态栏回到顶部，页内查找和锚点跳转都和普通网页一样。
- 需要整个宽度的页面（全屏的演示、3D 场景、播放页）：`hidden` 把侧栏整个收起，页面自己的栏里放一个展开按钮；手机上可以去掉顶栏（`mobileBar={false}`），由页面的栏打开抽屉。
- 手机底部标签栏（`tabs`）：地点固定、在手机上天天用的产品（同时有 App 的，网页和 App 一致），md 以下用底部标签栏代替顶栏和抽屉。
  - 2–5 个地点，图标 + 一个短词；当前项全对比文字 + 字重 500，其余次要文字色，不加强调色。数字挂在图标右上角，和侧栏里的数字一致。
  - 没有顶栏，品牌和 `actions` 在手机上不出现；侧栏里有、标签栏没有的入口（分组下的条目、账户）要在页面里另有去处。
  - 高 56 加底部安全区，这个高度是外壳根元素上的 `--shell-bottom`，主区域底部让出这么多。外壳里贴底浮着的东西（右下角的按钮）放在它上面：`bottom-[calc(var(--shell-bottom)+1rem)]`。传送到 `body` 的浮层（Toast、弹框、抽屉）拿不到这个变量，它们本来就盖在标签栏上面。
  - 屏幕键盘弹起时标签栏让开，把地方留给输入框。kit 不跟踪键盘，项目自己做：焦点在输入框里、可见区域比窗口矮了 120 以上，就在 `<html>` 上标 `data-keyboard`，再用外壳的两个属性收起标签栏。iOS Safari 和安卓 Chrome（默认）弹键盘时只缩可见区域，这样判断得到；页面设了 `interactive-widget=resizes-content` 的话，安卓会把整个窗口缩小，判断不到，标签栏就留在键盘上面。

    ```ts
    const vv = window.visualViewport
    const editable = (el: Element | null) =>
      el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
    const update = () =>
      document.documentElement.toggleAttribute("data-keyboard", !!vv && editable(document.activeElement) && window.innerHeight - vv.height > 120)
    vv?.addEventListener("resize", update)
    addEventListener("focusin", update)
    addEventListener("focusout", () => requestAnimationFrame(update))
    ```

    ```css
    html[data-keyboard] [data-shell-tabs] { display: none; }
    html[data-keyboard] [data-has-tabs] { --shell-bottom: 0px; }
    ```

## 工作台外壳

整天开着、要在多个「地点」之间切换的工作台类产品（对话、文档、项目、表格并列），用这一套代替 AppShell。gallery「模式 · 工作台外壳」是示例。

- 宽屏（≥ 760）：rail 72 + 二级栏 264 + 主区 + inspector。
- rail：只放地点图标（21 左右）和悬停标签，当前地点用 `pressed` 填充；地点多了收进「更多」，rail 保持短；账户、设置放在底部。
- 二级栏：当前地点的分组、列表或筛选；< 1100 时收起，可以用快捷键切换；地点不需要时就没有这一栏。
- 标题栏 52 高、不透明，左边是当前对象，右边是它的操作。
- inspector：右侧的详情栏，用 `Drawer mode="dock"`。宽 360–520（默认 400），拖左边缘调整（`ResizeHandle`，双击复位），按地点记住宽度。其他可调宽的栏也用 `ResizeHandle`。
- inspector ≥ 1440 时停靠成一栏，主区让出宽度、仍可点击；更窄时浮在主区上面，点外面关闭。
- inspector 里打开关联对象最多叠 3 层，第 4 层替换最上层；标题左边有「返回」；对象可以「提升」到主区打开。
- 窄屏（< 760）：rail 和二级栏变成从左边滑出的抽屉；对象用底部弹层（原生端是系统 sheet）打开，不用 inspector。
- 数值写成常量，只定义一次，别在页面里重复写数字。

## 页面宽度

只有三档，不允许按页面单独发明宽度：

| 档位 | 宽度 | 用于 |
| --- | --- | --- |
| `narrow` | 720 | 表单、设置、详情、长文 |
| `wide` | 1200 | 列表、看板、仪表盘 |
| `full` | 不限 | 宽表格、画布、编辑器 |

- `narrow` 和 `wide` 在主区域里水平居中：窗口比档位宽时，两边留白一样多；`full` 占满。不要让页面靠左、右边空一大块。页面自带目录栏时，正文和目录一组居中（`page-layouts.md`「长文 + 目录」）。页面内边距 `--space-page`（24，手机 16），顶部同样。`data-spacing` 会一起调整（`tokens.md`「间距」）。
- 长文一行 ≤ 40 个汉字（约 680px）。

## 页头（PageHeader）

- 页面标题 22 / 600，右边放主操作（≤ 1 个主按钮，其余收进 ⋯）。
- 不写副标题，解释放进 ⓘ。
- 有层级时，返回按钮放在标题左边；面包屑最多 3 级。

## 区块

- 用 `Section`：小标题（16 / 600）+ 内容，区块之间 `--space-section`（32）。
- 卡片只在内容确实需要单独成组时才用（比如仪表盘上的图表）。用 `Card`：1px 细线 + `rounded-lg` + `--space-card`（16）内边距，不加阴影，也不套卡片。指标用 `Stat`。

## 响应式

- 断点沿用 Tailwind：sm 640、md 768、lg 1024、xl 1280。
- 只做一套布局，靠宽度档位和断点逐级收起，不为平板或宽屏另写分支。
- 下面这些行为由组件自带：手机上弹框变成底部弹层、抽屉变成全宽、表格变成摘要列表、按钮平分一行。
- 触屏下控件和行自动撑到 ≥ 44（用的是 `pointer: coarse`，与宽度无关）；小图标按钮（`icon-sm`）是 36，点击区域扩到 44。
- 底部固定的元素要留出安全区：`env(safe-area-inset-bottom)`。
