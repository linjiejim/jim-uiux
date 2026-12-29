# Changelog

## 1.19.0 · 2026-12-29

输入框看得出能打字，占位文字不再像已经填好的，停靠在正文旁边的面板有了自己的底色（理由见 `references/decisions.md`「1.19.0」）。

- 能编辑的框有了悬停：边框深一档，底色动一点。`Input`、`Textarea`、`Select`、`Combobox`、`SearchInput` 都有；聚焦、只读、禁用时不变。
- 输入框的占位文字换成新颜色 `placeholder`，比元信息再浅一档（≥ 3:1）。打开「增强对比度」时和元信息一样。下拉框没选时的「请选择」不变。
- 新 `fieldBox`、`fieldBare`（在 `input.tsx` 里）：框里不止一行字时，边框、悬停和焦点由外面的框画一次，里面的输入框不再画。gallery「表单」新例子「框里不止一行字」。
- `SearchInput`：末尾能放东西（`children`，比如换一种搜法的开关），能传 `ref` 和输入框的其他属性，点图标也能开始打字。
- 新 `.beside`（在主题里）：停靠在正文旁边的面板用侧栏的底色，里面的细线和控件跟着换，组件不用改。gallery「正文旁边的面板」已经换上。
- 修复：按钮贴着窗口边时，鼠标一下移出窗口，它的提示会一直留着，直到鼠标再回来。现在跟着鼠标一起走。
- 新规则：一串往来 + 回复（写回复的框固定在最新一封旁边，不跟着滚走；邮件最新的在上面，聊天最新的在下面）；能展开的就能收起；工作台的地点可以自己拖着排，悬停不换二级栏，少用的一组钉在栏底。
- 守卫新增：占位文字 ≥ 3:1；旁边的面板里元信息 ≥ 4.5:1，增强对比度下控件边框 ≥ 3:1。
- 升级时注意：重新装组件或守卫时连 `theme` 一起装，它们用到 `text-placeholder`、`border-input-hover`、`bg-field-hover` 和 `beside` 这几个新名字。项目里自己写的 `placeholder:text-faint-foreground` 改成 `placeholder:text-placeholder`。

## 1.18.1 · 2026-12-28

- 修复：用了 `MotionRow` 的列表里，一行字太长时会把整行撑宽，右边的时间和按钮被挤出去看不见。现在行和列表一样宽，长的字照常省略。用着 `@jim/use-list-motion` 的项目升级这一个文件就行。

## 1.18.0 · 2026-12-27

手机 App 的规范加上了安卓，示例里的手机都能真的操作（理由见 `references/decisions.md`「1.18.0」）。网页的组件和默认外观没有改动，不用升级。

- 「iOS」栏目改成「手机 App」：`references/ios/` 搬到 `references/mobile/`。规则两个平台通用，安卓不一样的地方写在每一条里；`README.md` 有一张两个平台的差别总表。
- 新 `mobile/android.md`：安卓独有的，包括返回手势和预测返回、铺满屏幕、一份页面两套控件、颜色和深浅色、权限和通知、安装包和更新。
- gallery 的手机不再是图：能点、能滑、能打字，页面会跳转，键盘会弹起，做错了能撤销。每台从那条规范要说的样子开始，往下是一整个演示 App。鼠标、手指、键盘都能用。
- gallery 新页「手机 App」：同一个演示 App，iPhone 和安卓并排。另外三页顶上能切平台，记住你选的。
- 旧地址 `#/ios-chat`、`#/ios-navigation`、`#/ios-surface` 还能打开。`aligned` 项目在 `follows` 里写过 `ios/…` 的，改成 `mobile/…`。

## 1.17.0 · 2026-12-27

新栏目：iOS 原生。做 iPhone App 时的对话界面、导航和手势、列表和状态，收自四个私有的手机应用，带图（理由见 `references/decisions.md`「1.17.0」）。网页的组件和默认外观没有改动，不用升级。

- 新 `references/ios/`：先读 `README.md`（十条要点、底线、token 怎么落到 App 里），再按需要读三篇。每条都写了怎么做、为什么、常见的坑，要用到系统接口的附上 Expo / React Native 的写法。
- `ios/chat.md`：和助手的对话。回答整条出现，等的时候只写「正在回复」，到了从问题那一行读起；提议点了头才生效；多张图排成一行左右滑；输入框跟着键盘；别的 App 分享来的先放进输入框；从任何一页都能带着「关于：这一页」来问。
- `ios/navigation.md`：标签栏还是侧边抽屉、系统抽屉的三种高度、从抽屉里去别的页、菜单和确认框从按钮旁边出来、手势谁先谁后。
- `ios/surface.md`：页头和安全区、左滑的列表、有旧内容时的加载和出错、字号、多套主题、提示条、更新和通知。
- gallery 新增 iOS 三页（对话、导航和手势、界面），浅色、深色和主题都跟着走；「等待和到达」可以点着试。
- `adoption.md`「原生移动端」改成入口，细则都搬进 `ios/`；`checklist.md` 加了 iPhone App 一节。

## 1.16.0 · 2026-12-25

读长文这件事有了现成的一套：正文排版、目录、页内跳转，以及博客、文档、课程这类网站的页面规范。收自两个下游项目（理由见 `references/decisions.md`「1.16.0」）。原有组件没有改动。

- 新 `.article`（`@jim/article`，一个样式文件）：给 Markdown 渲染出来的标题、段落、列表、引用、代码、表格定样式，都取自主题。字号用 `--text-article` 调，不写就是 16 / 26。它不在 `@jim/all` 里，要单独装，在 `jim-theme.css` 之后引入。
- 新组件 `TocAside`、`TocButton`、`TocBar`（`@jim/toc`）：同一份目录的三种放法。放得下时在正文旁边吸顶；放不下时收进标题下面的按钮；手机上往下读时，文章标题接替顶栏，点它打开目录。`useActiveHeading` 告诉你正在读哪一节。
- 新 `jumpTo`（`@jim/jump-to`）：页内链接的点击。更新网址、滚过去、把焦点带到那里，第二次点同一项也有反应，按返回能退回来。
- 新 `useScrolledDown`（`@jim/use-scrolled-down`）：往下读时让顶栏让位，往上滚就回来。
- 新规范 `patterns/content-site.md`：内容型网站和应用不一样的地方，包括正文字号和行宽、列表页一次列全、筛选写进网址、看大图、一套线稿适配深色。`page-layouts.md`「长文 + 目录」同步改写。
- gallery「页面布局」新例子「长文 + 目录」：1280、800、375 三个宽度，可以直接滚、直接点。
- `strings` 新 `contents`（「本页内容」），`lib/icons.ts` 新 `ListTree`。用 `configureStrings()` 传自己文案、或换了图标库的项目，要各补一条。

## 1.15.0 · 2026-12-24

正文旁边的面板：笔记、批注、助手这类「读着正文用」的面板有了规则和组件，收自 jim-learn 的课程底座（理由见 `references/decisions.md`「1.15.0」）。不用新参数时和原来一样。

- 新版面规则「正文旁边的面板」（`patterns/layout.md`）：窗口 ≥ 1280 时面板停靠成右边的一栏，宽 360–520；不到 1440 时外壳的侧栏收成图标栏让出地方；更窄时面板放进盖层。
- 新组件 `SideSheet`（`@jim/side-sheet`）：停靠面板的窄屏形态。sm 以上从右边滑出（宽 400），手机上从底部升起（可见高度的 92%），键盘弹起时跟着缩短，底部的输入框不会被盖住。没有自己的标题和按钮，里面放的就是停靠时那个面板；关闭后焦点回到打开它的地方。
- 新 `useSidePanel(open)`：告诉你面板现在该停靠还是进盖层，以及交给 `AppShell` 的两个值。断点是 `PANEL_DOCK_MIN`（1280）和 `PANEL_ROOMY_MIN`（1440）。
- `AppShell` 新 `rail` + `onRailExpand`：从外面把侧栏按在 56 的图标栏上，不改用户记住的选择；按着的时候用户自己点开，就记下来并通知调用方松手。
- gallery「页面布局」新例子「正文旁边的面板」：同一个页面在 1440、1300、800、375 四个宽度下的样子，可以直接操作。
- `annotations.md`：批注侧栏在窄屏的形态从 `BottomSheet` 改成 `SideSheet`（手机上一样是底部弹层，平板上改成右边的一栏）。
- e2e 新 `side-panel.e2e.ts`：四个宽度下面板的形态、侧栏让位和归还、盖层的焦点去向。

## 1.14.0 · 2026-12-24

皮肤能换的东西变多了：线宽、阴影、字重也成了变量，并附五个做好的主题案例（理由见 `references/decisions.md`「1.14.0」）。默认外观和原来一样。

- 新形状变量：`--line-width`（所有边框和分隔线）、`--radius-pill`（开关、滑杆、进度条）、`--shadow-control`、`--shadow-card`、`--weight-label`、`--weight-heading`、`--tracking-heading`。说明在 `tokens.md`「形状变量」。
- 五个主题案例：`@jim/skin-press`（纸刊）、`skin-console`（控制台）、`skin-candy`（软糖）、`skin-outline`（粗描边）、`skin-legible`（高可读）。装一个 CSS 文件，`<html>` 写上 `data-theme`，组件不用改；每套都过浅色、深色、增强对比度和所有强调色预设的守卫。
- gallery 新页「主题案例」：同一个页面换着穿，附安装写法和各自改了哪些值。
- 新密度 `data-density="large"`：控件 36 / 44 / 52，行高 56。
- 组件内部的图标集中到新文件 `lib/icons.ts`（`@jim/icons`）：换图标库只改这一处。
- 升级时注意：重新装组件时连 `theme` 和 `utils` 一起装，新组件用到 `shadow-control`、`shadow-card`、`rounded-pill` 这几个新类。改过 `font-medium` / `font-semibold` 字重的项目，改成写 `--weight-label` / `--weight-heading`。

## 1.13.0 · 2026-12-16

焦点环画在放得下的地方，鼠标点过的控件不再留一圈环（理由见 `references/decisions.md`「1.13.0」）。

- 新工具类 `focus-inset`：焦点环画在控件里面。会裁切的容器里、间距不到 5px 的一排或一列里用它，整组写 `*:focus-inset`。规则在 `tokens.md`「焦点与禁用」。
- 新 `trackFocusModality()`（`@jim/focus-modality`）：入口调用一次，鼠标或触屏按下后不亮焦点环，按下一个键再亮。以前窗口里第一次点击、组件用脚本挪焦点时，点过的按钮会留着环，看着像选中了。
- 这些地方的焦点环不再被裁掉或压到旁边：侧栏导航项、分段控件、标签栏的第一个标签、表格的行和翻页按钮、行操作、手机版列表行、抽屉的上一条 / 下一条、筛选条 chip 里的按钮和下拉选项。筛选下拉的选项聚焦时除了底色，也有焦点环了。
- `SwatchPicker`：选中的色块聚焦时，焦点环画在选中环外面，不再和它重叠；色块间距从 10（`sm` 8）加到 12（`sm` 10）。
- 菜单项、选择项、文本框、命令面板、拖动把手在 Windows 强制颜色模式下也看得到焦点（`outline-none` 换成 `outline-hidden`）。
- 守卫新增：焦点用 `ring-*` 画或写死偏移和宽度、Tailwind 默认阴影（`shadow-sm` 等）、SVG 属性里写颜色名（`fill="white"`）、次要文字加透明度（`text-faint-foreground/60`）、JSX 里小于 12 的 `fontSize={n}`。
- e2e 新 `focus.e2e.ts`：增强对比度下量焦点环有没有被裁、有没有伸进邻居，以及鼠标按下后环不亮。
- `tokens.md`：`destructive` 的用途写上必填标记（字段标签后面的 `*`）。
- 升级时注意：入口加一行 `trackFocusModality()`。重新装 `@jim/guards` 后，项目里 `focus-visible:ring-2` 这类焦点写法、写死的 `outline-offset`、`shadow-sm`、SVG 的 `fill="white"` 会让守卫失败：焦点改用全局 outline 或 `focus-inset`，阴影用 `shadow-popover`，颜色用 token；确实要例外的行写 `design-allow: <原因>`。

## 1.12.1 · 2026-12-12

- 提示里的长编号可以折行，窄屏上的菜单和选择器会在剩余空间里滚动，搜索框保持可见。需要让提示留在弹框里时，给 `Tooltip` 传 `collisionBoundary`，给 `IconButton` 传 `tooltipBoundary`。默认仍可跨过弹框边缘。
- 从子菜单按 Esc 回到原菜单项，再按一次才关闭菜单。底部弹层打开后，Tab 留在面板里。开启减少动态效果时，面板只淡入淡出。
- 确认弹框里的长说明可以单独滚动，按钮保持可见。给复制按钮加提示后，点击仍能复制。
- 搜索面板有了读屏名称。单选也可以用方向键打开。搜索新成员时，点击或按回车不会误选上一次的结果。
- 展示页的「项目成员」可以复制示例邀请链接，「重命名」保存后会关闭并记住新名字。

## 1.12.0 · 2026-12-05

手机底部标签栏、列表里一行来了走了的动效、抽屉里吸顶的一行，以及显示 Markdown 时中文加粗的写法，都收自一个私有项目（理由见 `references/decisions.md`「1.12.0」）。不传新参数时和原来一样。

- `AppShell` 新 `tabs`：手机上（md 以下）不要顶栏和抽屉，换成底部一条标签栏，像 App 一样；2–5 个地点，图标右上角可以挂数字，`onClick` 能交给路由。标签栏的高度（含底部安全区）是 `--shell-bottom`，主区域底部让出这么多，根元素带 `data-has-tabs`。键盘弹起时让开的做法写在 `patterns/layout.md`。
- 新 hook `useListMotion` + `MotionRow`：实时列表里来了一行就展开进来，走了一行就原地收起，旁边的行滑过去补位；换筛选、翻页、第一次加载、一次来走超过 6 行都不动。`useFreshAbove`：往下读时上面来了新的，数出几条，给「↑ N 条新」胶囊用，点了回到顶部。规则在 `patterns/feedback.md`「列表里的进出」。
- 新动画 token：`animate-row-in` / `animate-row-out`（一行展开、收起，减少动效时只淡入淡出）、`animate-pop`（开关图标翻转时弹一下）、`animate-rise`（自己刚发出的一条从下面升上来）。
- `Drawer` 新 `--drawer-bg`：面板自己的底色（浮起时 popover，停靠时 background）。抽屉里列表上面那一排切换吸顶时用它涂底，写法在 `components.md`「Drawer」。
- `content.md` 新「显示 Markdown」：渲染 agent 和用户写的中文时加 `remark-cjk-friendly`，不然 `**为什么：**适合` 这样的加粗不生效，星号原样露在页面上。
- `strings` 新 `mainNav`（「主导航」）。用 `configureStrings()` 传自己文案的项目要补上这一句。
- gallery：「动效」页加了列表进出的演示（归档、来一条、一次来 8 条、换范围、「↑ N 条新」）；「页面布局」页用一个手机宽的框演示底部标签栏；「弹层」页的抽屉多了一个带吸顶标签的列表。

## 1.11.0 · 2026-12-02

`AppShell` 收下游的几项：整页滚动、全宽页面、抽屉里的链接、外部链接（理由见 `references/decisions.md`「1.11.0」）。不传新参数时和原来一样。

- `AppShell` 新 `scroll`：默认 `"inside"` 只滚主区域，和原来一样；`"document"` 整页滚动，侧栏和手机顶栏吸住。手机上地址栏能收起、点状态栏回到顶部，页内查找和锚点像普通网页。内容型网站用它。
- `Page fill` 在整页滚动的外壳里取视口高度减去手机顶栏（`--shell-top`）；只滚主区域时不变。
- 全宽页面：`hidden` 把侧栏整个收起（md 以上不留图标栏），`onCollapse` 让侧栏自己的按钮也整个收起；`mobileBar={false}` 去掉手机顶栏，用 `mobileOpen` / `onMobileOpenChange` 从页面自己的栏打开抽屉。
- 抽屉里点任何链接都立刻关上，包括项目自己的路由链接；新标签打开的不关。
- `NavItem` 新 `target`（`"_blank"` 自动带 `rel="noreferrer"`），`onClick` 拿到点击事件；`AppShell` 新 `actions`：品牌旁的小图标按钮，手机顶栏右端也有一份。
- 根元素多了 `data-scroll`、`data-sidebar` 和 `group/shell`，页面可以按外壳的状态调整。

## 1.10.2 · 2026-11-24

长文目录的摆法、按需加载页面的切换，交付自检多两条（理由见 `references/decisions.md`「1.10.2」）。

- `patterns/page-layouts.md` 新增「长文 + 目录」：正文 `narrow`，目录栏 224 宽、紧挨正文，两者作为一组在主区居中；内容区放不下时收起目录。
- `patterns/feedback.md`：切到按需加载的页面时，页头立刻换，正文 300ms 后出骨架，不留空白；下一步多半会去的页面空闲时预取。
- `checklist.md`：宽屏（≥ 1600）截图确认页面居中；在侧栏连续切换页面，确认正文不留空白。
- `consumers.json` 登记 ohmwork。

## 1.10.1 · 2026-11-24

英文版的更新记录；`InlineRename` 的文字和同列对齐（理由见 `references/decisions.md`「1.10.0」里标了 1.10.1 的几行）。

- 新 `CHANGELOG.en.md`：每一版的英文说明，和 `CHANGELOG.md` 逐条对应。gallery 英文模式下的更新提示、「更新内容」和设置里的列表都读它；GitHub Release 在中文后面接上英文。`patterns/updates.md` 写了两种语言的应用怎么按界面语言选一份。
- `InlineRename` 的文字不再比表头和同列的文字往右 7px：框向两边伸出去，文字留在原位。`DataTable` 的单元格给伸出去的框留了地方。
- 升级时注意：`InlineRename` 的文字左移 7px（跟在它后面的内容左移 14px），框往两边各伸出 7px。放在自己的 `truncate` 或 `overflow-hidden` 容器里、或者紧挨着图标（间距不到 8px）时，要给框留出地方：容器加 `-mx-2 px-2`，和图标的间距至少 `gap-2`，否则框会被切掉或压到图标。留不出来就传 `className="mx-0 max-w-full"`，保持原来的位置。

## 1.10.0 · 2026-11-24

格式化工具、更严的守卫、英文文案、多选和原位改名；gallery 全站中英文、更精简，并加上渲染级测试（理由见 `references/decisions.md`「1.10.0」）。

- 新 `lib/format.ts`：`formatDate`（今年「10月31日」，跨年带年份）、`formatRelative`（「刚刚」「3 分钟前」「昨天 09:00」，只用在动态流里）、`formatMoney`（「¥128,000」）、`formatNumber`、`formatPercent`、`formatBytes`、`formatTime`。语言跟着 `strings` 的 `locale`。
- kit 自带英文文案：`configureStrings(en)`。`Strings` 新增 `locale` 和相对时间的几句话；上传失败的原因不再用全角冒号硬拼。
- `Combobox` 新增 `multiple`：已选项是标签，放不下时收成「+N」；重新打开时已选项排在最前；支持异步搜索（加载中、没有结果、失败重试）和新建选项；Backspace 删掉最后一个。
- 新组件 `InlineRename`：名字就在眼前时原位改名。回车或点开保存，Esc 取消（不会顺带关掉外面的抽屉或弹框）；中文输入法组字时的回车不保存；支持校验、异步保存和从菜单发起。`patterns/overlays.md` 写了什么时候用它、什么时候仍用弹框。
- 守卫新增五条：比 600 更粗的字重、10 以上的 z-index 没用层级 token（`z-[1]`–`z-[9]` 留给组件内部）、写死的时长和曲线、`dark:` 颜色覆盖、「确定」「提交」「OK」这类按钮文案。
- gallery：
  - 全站中文 / 英文：侧栏底部的「EN / 中」切换，也可以用 `?lang=en`；样例数据、日期和数字一起换。
  - 侧栏重排成四组、标签缩短；列表的表格和网格合成一项，用页头的切换进入。
  - 每页先展示，背景、理由、源码路径收进标题旁的 ⓘ；文案大幅精简。
  - 新加多选和原位改名的演示。
- 修复（渲染级测试查出来的）：对比度守卫改按屏幕实际显示的 8 位颜色计算，浅色的 `--success-subtle` 因此从 9% 降到 8%（「已完成」徽章原来只有 4.49:1）；`Button` 加载中不再丢掉按钮名字（以前文字用 `invisible` 藏起来，读屏读不到）。
- 渲染级测试：`pnpm e2e`（Playwright + axe）在每个页面 × 浅色 / 深色 / 手机 / 增强对比度下查无障碍问题，加焦点归还、翻页守卫、减少动效、语言切换的交互检查和几张截图；PR 上的 CI 会跑。`pnpm e2e:baselines` 在 Docker 里重做截图基线。
- 升级时注意：重新装 `@jim/guards` 后，项目里的 `font-bold`、`z-50` 这类裸 z-index、`duration-300` 这类写死的时长、`dark:` 颜色覆盖、「确定」按钮会让守卫失败；改成 token，或者在那一行写 `design-allow: <原因>`。要英文界面的项目启动时调用 `configureStrings(en)`。

## 1.9.0 · 2026-11-24

动效修好了，可配置的取值补成 token，组件的一批正确性问题修掉（理由见 `references/decisions.md`「1.9.0」）。默认外观不变。

- 修复：抽屉关闭时看不到动画。gallery 的 CRUD 和列表详情在关闭的同一刻清掉了选中项，内容立刻卸载；新 hook `useLastDefined` 在退出动画期间保留最后的内容（`overlays.md` 写了这条规则）。抽屉、底部弹层改成实心滑入滑出，不再边滑边变透明；退出动画停在终点（`forwards`），卸载晚一帧也不会闪回。
- 修复：系统打开「减少动态效果」时，抽屉、底部弹层、手机侧栏、上传面板以前直接出现和消失，现在会淡入淡出。新测试守着「`--motion` 为 0 时每一种进出都是完整的淡入淡出，退出停在终点」。
- gallery「动效」页重做：进出都演示，加「慢放 ×5」和「按减少动效播放」，抽屉和底部弹层也在里面，另有曲线对比。
- 字号和字体真正可以覆盖了：`--text-*`、`--font-sans`、`--font-display`、`--font-mono` 的取值移到 `:root`，覆盖后所有 `text-*` 类跟着变；标题（h1–h4）用 `--font-display`。
- 新 token：叠放四层 `--z-sticky` / `--z-float` / `--z-overlay` / `--z-toast`；焦点 `--focus-width`、`--focus-offset`、`--focus-halo`；`--disabled-opacity`。增强对比度下文本框的焦点光晕也变成实色。没写时长和曲线的过渡默认 `--duration-fast` + `--ease-out`。
- 焦点：从代码打开的弹框、抽屉、确认框（表格行回车、菜单项、`useConfirm`）关闭后焦点回到原处，不再掉到页面上；弹框打开时聚焦第一个输入框而不是 ⓘ；确认按钮执行中保留焦点。新 hook `useReturnFocus`。
- 抽屉翻页：有未保存的修改时按 ↑ / ↓ 不再直接翻走（以前会丢掉修改），点上一条、下一条先问；上面叠着弹框时不翻。
- `DataTable`：编辑、删除后留在当前页（以前每次数据变化都跳回第 1 页）；排序时回到第 1 页并清空勾选；新 prop `resetKey`，搜索和筛选变了就传新值；服务端分页也记住每页条数；行里弹出的菜单、弹框不会误点开这一行；勾选框有了名字（「全选本页」「选择「标题」」）。
- 表单：`Select`、`Combobox`、`RadioGroup`、`SwatchPicker` 传 `value={undefined}` 时显示为空（以前会留着上一次的选择）；`Checkbox`、`Switch` 放在 `Field` 里会用字段标签做名字，并接上说明和错误；字段错误出现时读屏会念出来（`Field`、`DetailList`）；`DetailList` 编辑态的单选组、滑杆有了名字。
- 筛选条：✕ 在触屏上的点击区域到 44，清除后焦点留在筛选条上；两种筛选按钮的弹出层一样宽、最高 320；`Select`、`Combobox` 加 8px 避让边距。
- 触屏：小图标按钮（`icon-sm`，36）的点击区域扩到 44。设置页的分组间距跟着「留白」旋钮走（标准 40）。
- `Tooltip` 不在 `TooltipProvider` 里也不会报错（自带一个）；`Tabs` 的焦点环和下划线不再被裁掉；更新记录弹框关闭时不再闪「还没有更新记录」；`unseenReleases` 遇到不是 SemVer 的版本号返回空。
- 升级时注意：客户端分页、自己过滤 `data` 的表格，把搜索和筛选拼成 `resetKey` 传给 `DataTable`，否则筛选后不会回到第 1 页（只会退到最后一页）。Toast 的层级从 sonner 的 999999999 改成 `--z-toast`（60）：项目里有比 60 更高的自定义层时，调高 `--z-toast`。`TabsList` 的 `className` 只作用在外层，写在上面的 `gap-*`、`justify-*` 不再影响标签。

## 1.8.0 · 2026-11-23

主题工作室、更多配色预设、增强对比度、版面留白和页面布局规范（理由见 `references/decisions.md`「1.8.0」）。默认皮肤的取值不变，已有组件的用法不变。

- gallery 新页「主题工作室」（`#/studio`）：调中性色（预设，或色相 + 浓度）、强调色（预设，或任意颜色）、对比度（柔和 ↔ 高）、圆角（0–16）、密度、留白和字体，整个 gallery 实时换上。每一条对比度检查（浅色、深色、增强对比度）都列出来，不达标的自动挪到刚好达标；导出的皮肤文件放在 `jim-theme.css` 之后就能用，「复制链接」可以原样分享。
- 新预设：中性色 `slate`（冷灰）、`sage`（灰绿）、`mauve`（灰紫），`<html data-theme>`；强调色 `accents.css`：蓝、靛、紫、玫红、青，`<html data-accent>`，可以和任何中性色组合。registry：`@jim/preset-slate`、`@jim/preset-sage`、`@jim/preset-mauve`、`@jim/preset-accents`。
- 增强对比度：系统打开「增强对比度」（`prefers-contrast: more`）时自动生效，`data-contrast="more"` 可以强制。次要文字 ≥ 7:1，元信息 ≥ 5.5:1，控件边框 ≥ 3:1，焦点环 3px；任何皮肤都适用。
- 留白旋钮 `data-spacing="compact|relaxed"` 和 token `--space-page`、`--space-section`、`--space-field`、`--space-card`；`Page`、`Section`、`FieldGroup` 改用它们，默认值和原来一样。
- 新组件：`Slider`（读数在右，方向键可调）、`SwatchPicker`（从固定的一组颜色里选，`categoricalOptions()` 给九种分类色）、`Stat` / `StatGrid`（仪表盘指标）、`Card` / `CardGrid`（卡片和自动列数的卡片网格）、`PageColumns`（主栏 + 320 的侧栏）。`strings.ts` 新增 `colorName`。
- 新规范 `patterns/page-layouts.md`：概览、列表、对象详情页、列表-详情分栏、主栏 + 侧栏、设置、分步表单、空页与结果页、单卡片页、编辑器、看板、卡片网格，各自的宽度、间距和组件，以及滚动和吸顶的规则。gallery 新页「页面布局」有每种的线框图。
- 守卫：对比度规则抽成 `guards/contrast-lib.ts`（工作室用同一份）；现在检查每个中性色预设 × 每个强调色预设 × 浅色 / 深色 × 增强对比度。缺了某个 token 也算失败。
- 细节：字体改用带光学尺寸轴的 Inter（`@fontsource-variable/inter/opsz.css`），大字和数字更精致，中文不受影响；标题 `text-wrap: balance`、段落 `pretty`；触屏不再有灰色点击高亮。
- 修复：`PageHeader` 的操作多时，手机上标题不再被挤得看不见（操作换到下一行）。
- `Page` 的 `narrow` / `wide` 改成在主区域里居中（以前靠左，窗口宽时右边空出一大块）；`full` 不变。
- gallery：左下角「主题与旋钮」和工作室共用一份设置（旧设置自动迁移），可以切中性色、强调色预设；表单页加滑杆和色块示例，颜色页加预设说明。gallery 有了 logo：文字标「jim-uiux」，连字符画成打开的开关；小写 j（点是圆角方块）做 favicon 和应用图标。
- 升级时注意：要光学尺寸，把入口的 `import "@fontsource-variable/inter"` 换成 `import "@fontsource-variable/inter/opsz.css"`（不换也能用）。重新装 `@jim/guards` 后，对比度测试会多出增强对比度一档；项目皮肤的正文色太浅时会在这里失败。页面不再靠左：窄页、宽页在宽窗口里会居中，自己在 `Page` 外面套了 `mx-auto` 或左对齐假设的地方可以删掉。

## 1.7.0 · 2026-11-23

版本更新的整套说法：有新版本时怎么提示，更新以后怎么说改了什么，更新内容怎么写，CI 怎么从提交起草（理由见 `references/decisions.md`「1.7.0」）。已有组件的用法不变。

- 新规范 `patterns/updates.md`：什么时候说什么（下载中、等重启、等刷新、更新后第一次打开、设置里）；`CHANGELOG.md` 的模板（注意 / 新增 / 改进 / 修复）和写法；从提交到 Release、更新清单、应用里的流程。
- 新组件 `ReleaseNotesDialog`、`ReleaseNotes`，hook `useReleaseNotes`（更新后说一次「已更新到 x · 查看更新内容」）和 `useNewVersionPrompt`（web 部署了新版本：「刷新页面」）。新 lib `changelog.ts`：`parseChangelog`、`unseenReleases`、`compareVersions`，也认 Keep a Changelog 和 release-please 的标题。
- 新 registry 条目 `@jim/release-notes-script`：`scripts/release-notes.mjs`。`draft` 从 Conventional Commits 起草下一节，`notes` 取出一版给 Release 和更新清单（缺了用提交兜底），`check` 在 PR 里核对版本号有没有更新内容。不依赖任何包，不在 `@jim/all` 里。
- `notify.info` 可以带一个动作，带动作时停留 8 秒。
- 修复：Toast 上的动作打开对话框时，对话框不再一打开就关掉（动作执行前，按钮先交出焦点）。
- `strings.ts` 新增 `whatsNew`、`seeWhatsNew`、`updatedTo`、`allReleaseNotes`、`releaseNotesEmpty`、`releaseDate`、`newVersionReady`、`reload`。
- 规范：`feedback.md`、`components.md`、`content.md`、`adoption.md`、`checklist.md` 指向新规范；`SKILL.md` 加一条硬规则。
- gallery：新页「版本更新」；侧栏的版本号打开 jim-uiux 自己的更新内容，部署了新版本时提示刷新。
- CI：PR 检查版本号有没有对应的一节；合进 main 并部署后，新版本自动发 GitHub Release（tag `v1.7.0` 起），说明取自本文件。
- 升级时注意：用 `notify.prompt` 说「已下载 · 重启」的桌面应用（retrace、turnery），重启之后的那一步接上 `useReleaseNotes`。

## 1.6.0 · 2026-11-17

列表详情的新用法：模态抽屉加遮罩，方向键翻页。来自下游项目的反馈，理由见 `references/decisions.md`「1.6.0」。已有组件的用法不变。

- 新 hook `useListPaging`（在 `drawer.tsx`）：抽屉开着时，↑ / ↓（也接受 ← / →、K / J）切到列表的上一条、下一条；焦点在输入框里或按着 ⌘ / Ctrl / Alt 时不响应；抽屉开着时一直按打开那一刻的顺序翻，打开导致的重新排序不会让当前项跳走。
- 新组件 `DrawerPager`：放在 `DrawerHeader actions` 里，显示「3 / 12」和上一条、下一条按钮，提示里带快捷键。
- `strings.ts` 新增 `previousItem`、`nextItem`、`itemPosition`。
- 规范：`patterns/overlays.md` 新增「列表详情：遮罩与翻页」，选择表里把它和 dock inspector 分开；`components.md` 补上两个新 API。
- gallery：弹层页加「列表详情 · 遮罩与翻页」示例（未读排前，翻页时顺序不跳）。

## 1.5.1 · 2026-11-17

- `ResizeHandle`：用鼠标拖完之后，强调色的焦点线不再一直亮着。按下时把手会拿到焦点（好让方向键接着用），浏览器把这种程序给的焦点也算作 focus-visible；现在按下后只留悬停线，第一次按键时焦点线再出来。键盘操作不变。

## 1.5.0 · 2026-11-17

把 kit 里两处私下的实现抽成组件，下游各自写的那几份可以换掉了（理由见 `references/decisions.md`「1.5.0」）。已有组件的用法不变。

- 新组件 `ResizeHandle`：面板边缘的拖动区。拖动，或聚焦后按方向键（每步 16px，Home / End 到最小 / 最大），双击回到 `defaultValue`；`onValueChange` 拖动中调用，`onValueCommit` 完成后调用（在这里存宽度）。
- 新组件 `Progress`：知道总量的进度，`value / max`，带 `role="progressbar"`。
- `Drawer mode="dock"` 的宽度把手改用 `ResizeHandle`：多了双击回到 400、Home / End，按键不再传给页面。
- `UploadQueuePanel` 的进度条改用 `Progress`，读屏现在能读到每个文件的进度。
- 规范：`components.md` 写了两个组件，`patterns/layout.md`、`patterns/feedback.md` 指向它们；`downstream.md` 候选清单删掉这两项。
- gallery：弹层页加「拖动调宽」，反馈页加「进度」。

## 1.4.0 · 2026-11-16

Toast 到右上角；收回下游三个以上项目各写了一份的四个小组件（理由见 `references/decisions.md`「1.4.0」）。`notify` 和已有组件的用法不变。

- 桌面上 Toast 改到右上角；手机仍在顶部、占满宽度。
- 每条 Toast 右上角都有 ✕（之前只有错误和 `prompt` 有），后台进度（`loading`）除外；触屏上点击区 44px。✕ 和通知区的读屏名称改用 kit 文案（「关闭」「通知」），之前是 sonner 的英文。`strings.ts` 新增 `notifications`。
- 修复：错误 Toast 的淡红底之前被 `bg-popover` 盖住，从来没显示过。
- 新组件 `Info`（ⓘ 补充说明）：指上去稍等打开，点一下（触屏点按、键盘回车）固定，触屏上也能用。`PageHeader`、`Field` 的 `info` 改用它，之前是 Tooltip，手机上点不开。
- 新组件 `Kbd`（按键提示），命令面板改用它。
- 新组件 `CopyButton`：按钮自己变成「已复制」，1.5 秒后恢复；失败时「复制失败」；`iconOnly` 用在小地方。`strings.ts` 新增 `copy`、`copied`、`copyFailed`。
- 新组件 `Callout`：info / warning / danger / neutral 四种提示框。`ConfirmDialog` 里的失败原因改用 `Callout tone="danger"`（多了图标，文字改用正文色）。
- `IconButton`：`tooltip` 可以传文字，`tooltipSide` 改方向。
- 规范：`patterns/feedback.md` 写了新位置、✕，以及自己画标题栏的桌面应用怎么用 `offset` 避开标题栏；复制到剪贴板不弹 Toast 成为通用规则。`components.md`、`patterns/overlays.md`、`patterns/one-time-secret.md` 写了四个新组件。
- gallery：按钮页加复制和按键提示，弹层页加 ⓘ 说明，反馈页加提示框。
- 下游：`consumers.json` 里的 arbor 改为 turnery（仓库已改名为 `linjiejim/turnery`）；`downstream.md` 的反哺候选清单按 2026-11-16 的盘点更新。
- 升级时注意：retrace、turnery 的标题栏右侧有按钮，装上新的 `toast.tsx` 后给 `<Toaster>` 传 `offset={{ top: 标题栏高度 + 8, right: 16 }}`。

## 1.3.1 · 2026-11-08

- Drawer dock 的宽度把手：方向键处理不再用逗号表达式，项目里的 oxlint / eslint（`no-unused-expressions`）不再报警告。行为不变。

## 1.3.0 · 2026-11-08

收下游项目验证过的三项（来源和理由见 `references/decisions.md`「1.3.0」）。只加东西，已有默认值不变。

- Toast：`notify.prompt(id, message, action)` 是等用户处理、但不是错误的常驻提示（「新版本已下载 · 重启」），同一个 id 再弹会替换；`notify.loading(message)` 用于用户发起、在别处进行的慢操作，返回 id，结束时 `notify.dismiss(id)`。来自 retrace。
- 新组件 `ContextMenu`（右键菜单），和 DropdownMenu 共用样式（`menuClass`）；两种菜单都有子菜单（`Sub` / `SubTrigger` / `SubContent`）。`dropdownMenuParts` / `contextMenuParts`（类型 `MenuParts`）让一份项列表同时用于 ⋯ 菜单和右键菜单。来自 retrace。
- `PopoverAnchor`：浮层锚到触发按钮以外的地方（画布、3D 视图里的点）。来自 arbor。
- 规范：`components.md`、`patterns/overlays.md`、`patterns/feedback.md`、`patterns/list-crud.md` 写了右键菜单、子菜单、锚点浮层和两种新 Toast 的用法。
- gallery：数据展示页加右键菜单与子菜单，弹层页加锚到一个点的 Popover，反馈页加常驻提示和后台进度。
- 升级 retrace 时注意：它自己的 loading Toast 会把转圈画在 Toast 正中，换成 kit 的 `toast.tsx` 就好了。

## 1.2.0 · 2026-11-08

交互层共用，皮肤开放给项目；记下哪些项目在用，改动能往下推、也能提回来（理由见 `references/decisions.md`「2026-11-08」）。组件和主题的取值没有变。

- 新增 `references/downstream.md`：jim-uiux 管交互层、语义名和默认皮肤，项目管自己的皮肤和领域组件；换皮肤不变的底线；`registry` / `aligned` 两种接入；往下推和往回提的流程；当前的反哺候选清单。
- `tokens.md` 新增「换一整套皮肤」：项目主题文件给语义名赋值，可以桥接原来的 token 名，对比度守卫按项目皮肤算。之前「旋钮以外的值都锁定」只适用于默认皮肤。
- 新增 `consumers.json`：retrace、arbor（`registry`），greenhouse、ivan（`aligned`）。私有项目写进不提交的 `consumers.local.json`。
- 新增 `pnpm --dir gallery consumers`：逐个比对项目和这里的差异，汇总反哺候选；`--affected <ref>` 列出一次改动要同步哪些项目；`--discover` 找没登记的仓库。
- `SKILL.md`、`adoption.md`：接入时登记；改完系统后按名单往下推；`docs/DESIGN.md` 模板加「皮肤」。

## 1.1.0 · 2026-11-06

吸收 Greenhouse 4.2 里验证过的模式（理由见 `references/decisions.md`「2026-11-06」）。只加东西，已有默认值不变。

- Drawer 新增 `mode="dock"`：工作台的 inspector，不模态、没有遮罩；视口 ≥ 1440 停靠成一栏，更窄时浮起；宽 360–520 可拖、按地点记住；`useInspectorStack` 管最多 3 层的对象栈，`DrawerHeader` 新增 `onBack`。
- Dialog 新增 `fixed`：md / lg 高度固定（560 / 640），只有内容区滚动。
- 新组件：`CommandPalette`（⌘K，640×480，距顶部 120）、`FacetFilter` + `useFacetParams`（分面筛选，写进 URL）、`useUploadQueue` + `UploadQueuePanel`（上传队列）。
- 主题新增 9 对分类色 `--cat-*` / `--cat-*-subtle`（浅色、深色各一套），新增 `lib/categorical.ts`（`catClass`、`categoricalFor`、`CHART_SERIES`）；对比度守卫自动覆盖主题里声明的每个分类色。
- 规范：`layout.md` 加「工作台外壳」；`overlays.md` 加 inspector、固定尺寸弹框、命令面板和「嵌入页（iframe）」；`feedback.md` 加无限滚动（信息流和媒体网格）、上传队列和原生端的 Alert 例外；`filters.md` 加分面筛选；`tokens.md` 加分类色和应用内文字大小；`adoption.md` 写明原生端规则。
- 新模式：入口页、一次性密钥、批注侧栏。
- `decisions.md` 解决两个待定项（原生字号和按钮、命令面板、文件上传、图表配色），并更正已经不存在的 Greenhouse 出处（v1 / v2 web、CrudDetail）。
- gallery：新增「工作台外壳」「分面筛选与媒体网格」两页，弹层页加固定尺寸弹框、inspector 和命令面板，反馈页加上传队列，颜色页加分类色；整站可以用 ⌘K 跳转。

## 1.0.0 · 2026-11-05

- 开源：独立仓库 `linjiejim/jim-uiux`（MIT），站点和 registry 改由 GitHub Pages 托管，地址不变，仍是 `https://design.linjiejim.com/r/{name}.json`。
- 移除品牌专用预设，只留默认和暖灰（破坏性改动，所以升主版本号）。品牌色写在项目自己的主题里。
- 新增 `/version.json`，gallery 侧栏显示版本号。

## 0.3.0 · 2026-11-05

- `SettingsSection` 新增 `variant="grouped"`（和可选 `icon`）：设置放在弹框里时，每组是带小标题的卡片，分组一眼可见。设置页默认样式不变。规范见 `references/patterns/settings.md`「设置弹框」。
- 守卫：裸色值检查跳过纯注释行，`(#123)` 这类 issue / PR 号不再被当成颜色。

## 0.2.0 · 2026-11-01

- Toast 改到顶部居中、叠放（手机上在顶部，避开安全区）；浮层底，级别用图标颜色区分，错误加淡红底；新增 `notify.info`、`notify.warning`。
- 列表对象的查看、编辑、新建合并到同一个抽屉：`DetailList` 新增 `editing`，原位编辑，位置不变。
- 侧栏收起后，导航项悬停显示标签名。
- 新增 RadioGroup。
- registry 上线：`https://design.linjiejim.com/r/{name}.json`。

版本号同 `gallery/package.json`。破坏性改动（token 改名、组件 API 变化）升主版本号。

## 0.1.0 · 2026-11-01

初版，包含第一期和第二期。

- 原则、token（浅色 / 深色、3 个预设、4 个旋钮）、文案规范。
- 组件（shadcn registry `@jim/*`）：Button、IconButton、Field、Input、Textarea、Select、Combobox、Checkbox、Switch、Dialog、Drawer、BottomSheet、ConfirmDialog / useConfirm、Popover、DropdownMenu、Tooltip、Tabs、Segmented、Badge、StatusDot、Skeleton、Spinner、StateView、Toast（notify）、DataTable、Page / PageHeader / Section、FilterBar、SettingsSection / SettingRow / SaveBar、AppShell。
- 交互模式：弹层、反馈与状态、表单、列表与 CRUD、列表筛选、设置页、布局。
- 守卫：裸色值、字号下限、原生弹框和手写遮罩、emoji 图标，以及每个主题范围的 WCAG 对比度矩阵。
- gallery：基础、组件、模式三部分，可以实时切换主题旋钮。
