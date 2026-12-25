# 接入与维护

## 新的 React 项目（Vite / Next）

前提：已经配好 Tailwind v4 和 `@/*` 路径别名。

1. registry 地址：线上 `https://design.linjiejim.com/r/{name}.json`（push 到 main 后由 CI 自动部署）。调试未发布的改动时，用本地 `pnpm --dir <jim-uiux 仓库>/gallery dev`，地址换成 `http://localhost:5188/r/{name}.json`。
2. 项目根目录的 `components.json`：

   ```json
   {
     "$schema": "https://ui.shadcn.com/schema.json",
     "style": "new-york", "rsc": false, "tsx": true,
     "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral", "cssVariables": true },
     "iconLibrary": "lucide",
     "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" },
     "registries": { "@jim": "https://design.linjiejim.com/r/{name}.json" }
   }
   ```

   Next.js 的 App Router 项目把 `rsc` 设为 `true`，`css` 指向 `app/globals.css`。交互组件都带了 `"use client"`，但还没有在 Next 项目里实际装过一次，第一次用时先跑一遍构建。主题、守卫和 `.article` 在一个 Next 16 的 `aligned` 项目里用过，没有问题：字体用 `next/font` 时在皮肤里写 `--font-sans`；首屏的外观脚本放在 `<body>` 最前面，`<html>` 加 `suppressHydrationWarning`。
3. 安装：

   ```bash
   npx shadcn@latest add @jim/all @jim/guards --yes --overwrite
   ```

   这一步会覆盖 `lib/utils.ts`：新的 `cn()` 让 tailwind-merge 认识语义字号，否则 `text-body` 和 `text-muted-foreground` 合并时会丢掉一个。
4. 主 CSS 文件：

   ```css
   @import "tailwindcss";
   @import "./styles/jim-theme.css";
   /* 可选预设（npx shadcn add @jim/preset-slate @jim/preset-accents）：
      @import "./styles/presets/slate.css";    <html data-theme="slate">
      @import "./styles/presets/accents.css";  <html data-accent="blue"> */
   /* 或者在主题工作室（https://design.linjiejim.com/#/studio）调好皮肤，导出后：
      @import "./styles/<项目>-theme.css"; */
   ```

5. 入口文件：
   - `import "@fontsource-variable/inter/opsz.css"`（带光学尺寸轴：大字和数字自动用 Display 字形；只要字重轴时写 `import "@fontsource-variable/inter"`）。
   - 外面包一层 `<LucideProvider strokeWidth={1.75}>`、`<TooltipProvider>`，并渲染 `<Toaster />`。
   - 把 `APPEARANCE_BOOT_SCRIPT` 内联到 `<head>`。
   - 调用一次 `trackFocusModality()`（`@jim/focus-modality`）：鼠标点过的控件不留焦点环，按键后恢复。
6. 守卫：在项目根目录放 `design-guard.config.json`（字段见 `guards/guard-lib.ts`），然后跑 `npx vitest run tests/design`。把它加进 CI 或本地的检查流程。会查：裸色值、小于 12px 的字、原生弹框、自己写的全屏遮罩、emoji 图标、比 600 更粗的字重、10 以上的 z-index 没用层级 token、写死的时长和曲线、`dark:` 颜色覆盖、「确定」「提交」这类按钮文案、用 `ring-*` 或写死的偏移画焦点、Tailwind 默认阴影、SVG 里写死的颜色名、带透明度的次要文字，以及每个主题的对比度。确实要例外的行写 `design-allow: <原因>`。
7. 写 `docs/DESIGN.md`（模板见下文）。
8. 应用会发版（桌面、移动端、按版本发的 web）：`npx shadcn add @jim/release-notes @jim/release-notes-script`，建 `CHANGELOG.md`，发布工作流从它取说明，根组件里接上「已更新」提示。每次 push 就部署的 web 至少接上 `useNewVersionPrompt`。做法见 `patterns/updates.md`。
9. 在 jim-uiux 仓库的 `consumers.json` 里登记这个项目（字段见 `downstream.md`）。以后 jim-uiux 有改动，靠这份名单找到要同步的项目。

也可以只装需要的部分：`npx shadcn add @jim/theme @jim/button @jim/dialog`，registry 会自动带上依赖。

## 项目的 docs/DESIGN.md 模板

```markdown
# 设计

基于 jim-uiux <版本号>（见 https://github.com/linjiejim/jim-uiux）。本文只记录与默认值不同的地方。

## 旋钮
- 皮肤：默认（预设写 data-theme / data-accent；主题工作室导出的写文件位置和「再次打开」链接；自己的皮肤写文件位置，和默认不同的取向列在下面）
- 强调色：默认墨（黑）
- 圆角：默认 8
- 密度：舒适
- 留白：标准
- 默认外观：跟随系统

## 状态词表
| 词 | 色调 |
| …

## 例外
- <哪里> 用了 <什么>，因为 <原因>。（代码对应的行上有 design-allow 注释）
```

## 已有设计系统的项目

- 项目自己的 token 和组件优先，不要引入第二套。
- 本技能只用来补空白：交互模式、行为、文案，以及项目没有定义的尺寸。
- 在 `consumers.json` 里按 `aligned` 登记，写清跟哪些规范（`follows`），上游改了规范才找得到它。
- 想逐步迁移时，皮肤留着，先把项目的 token 名桥接到语义名，再按组件逐个替换（顺序见 `downstream.md`）。

## 非 React 项目（Vue / Nuxt / 纯 CSS）

- 拿 `jim-theme.css`（任何 Tailwind v4 项目都能用；不用 Tailwind 的项目也可以只用里面的 CSS 变量）、守卫和本技能的文档。
- 组件按 `components.md` 的规格，用对应生态的 headless 库来做（Vue 用 Reka UI 或 shadcn-vue）。

## 原生移动端

原生端用系统组件表达同样的意思，不追求和 web 长得一样。

- token 只管颜色和语义：同样的语义名、同样的值写进 `theme.ts`（浅色、深色各一份，分类色也一样）。
- 字号跟平台：正文用平台默认（iOS 17、Android 16），标题用平台的阶梯；不照搬 web 的 14。
- 字重 400 / 500 / 600 的上限只约束 web；原生标题跟平台（iOS HIG 的大标题、标题 700）。
- 按钮、sheet、Alert、菜单、开关、分段控件用系统组件，高度和圆角跟系统；触控目标 ≥ 44pt。
- 底部弹层用系统 sheet（expo-router 的 formSheet / SwiftUI sheet），不用 JS 画。
- 用户操作失败可以用系统 Alert（见 `patterns/feedback.md`）；字段错误、区块加载失败仍然就地显示。
- 应用内文字大小（`tokens.md`）乘在字号阶梯上，系统 Dynamic Type 再乘一次。
- 毛玻璃之类的系统材质只用在控件层（输入栏、浮动按钮），内容放在实心表面上。
- 交互模式、文案、五种数据状态、撤销与确认的规则照样适用。

## 升级

1. 看 `CHANGELOG.md`，确认从当前版本到目标版本之间改了什么。在 jim-uiux 里跑 `pnpm --dir gallery consumers <项目名>`，看这个项目哪些文件和上游不一样。
2. 重新安装：`npx shadcn add @jim/<item> --overwrite`。会覆盖本地改动，所以先用 `pnpm --dir gallery consumers <项目名> --diff <item>` 看清 `+` 行（项目自己的改动）是不是有意的。如果是有意的，要么把它提回 jim-uiux，要么记进项目 `docs/DESIGN.md` 的例外里。
3. 收拾安装器的噪音：shadcn CLI（4.23）重新安装时，会在内容没变的文件里加上或去掉 `"use client"`，会删掉 `lib/` 文件开头的说明注释（`strings.ts`、`appearance.ts`），npm 还可能顺手升级不相干的依赖（`lucide-react`）。把这些还原，让 kit 文件和上游逐字一致，再跑一次 `pnpm --dir gallery consumers <项目名> --path <项目目录>` 确认全是「一致」。
4. 跑守卫和项目自己的测试，用浅色、深色和手机宽度各截一张图。
5. 更新 `docs/DESIGN.md` 里的版本号。

## 把改动回馈给 jim-uiux

项目里发现更好的做法时：
1. 先在项目里验证。`consumers` 报告里的 `+` 行和「项目自己加的 ui 组件」就是候选。
2. 再按 SKILL.md 里「Changing the system」的顺序改回 jim-uiux。
3. 在 `decisions.md` 里写清原因。
