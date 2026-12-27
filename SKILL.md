---
name: jim-uiux
description: Jim's UI/UX design system — Notion-like minimal, black/white by default, themeable through a few knobs — as defaults that are already decided: tokens, shadcn-based components (a custom registry), interaction patterns (dialogs, drawers, bottom sheets, tables, forms, feedback, CRUD lists, filters, settings), copy rules, and vitest guards — plus a mobile section for native iPhone and Android apps (Expo / React Native, SwiftUI): chat with an assistant, tab bar, system sheets, gestures, lists, text size. Use whenever building or reviewing any web UI or phone app screen — a new page, a component, a whole app, a redesign, "make it look good", "polish this UI" — or when starting a project's design system; also for 设计规范 / UI 规范 / 交互规范 / 做个页面 / 做个后台 / 弹框多大 / 表格怎么设计 / 手机 App 的对话界面 / iOS 原生设计 / 安卓设计规范 / 套用我的设计系统 / jim-uiux. Project rules (AGENTS.md, an existing design system) win where they exist; this fills every gap.
---

# jim-uiux — decided defaults for UI/UX

The point: **don't re-decide small things**. Sizes, colours, overlays, table
behaviour, feedback and copy are already settled here. Spend judgement on the
product, not on the dialog width.

Gallery (living reference, runs the real components): https://design.linjiejim.com
(local: `pnpm --dir <skill>/gallery dev` → http://localhost:5188). The shadcn
registry is served from the same site at `/r/{name}.json`. Read a page there or
its source under `gallery/src/gallery/pages/` when a spec below is not enough.

## Taste in one breath

Simple and obvious first. Usable before pretty. Feedback for every action,
said once. Motion only to explain a change. Short copy. No overload.
Black/white/grey plus **one** accent; hairlines, not shadows; shadows only for
things that float. The same intent always gets the same component.
→ `references/principles.md`

## Workflow

1. **Find out where you are.**
   - Project already has jim-uiux (look for `jim-theme.css`, `design-guard.config.json`, `docs/DESIGN.md`) → use its components; read `docs/DESIGN.md` for its knobs and exceptions.
   - Project has its own design system → its tokens and components win. Use this skill for the gaps: patterns, behaviour, copy, sizes it doesn't define. Don't import a second system. To adopt the kit's components later, keep its skin and bridge its tokens to the semantic names (`references/downstream.md`).
   - New React project → install the kit (`references/adoption.md`), pick knobs (or tune a skin in the gallery's theme studio, `/#/studio`, and take its CSS; or start from an example skin, `/#/skins`), write `docs/DESIGN.md`.
   - Native iPhone or Android app (Expo / React Native, SwiftUI) → read `references/mobile/README.md` first, then the file for the screen at hand. System controls, the kit's token names and colours; the hard rules below that name web components don't apply, the ones about behaviour and copy do.
   - Not React (Vue/Nuxt, plain CSS) → take `jim-theme.css`, the guards and these docs; rebuild components to the same specs.
   - A project that newly installs the kit or aligns its own system to these rules gets one entry in this repo's `consumers.json` (fields: `references/downstream.md`), so later changes can find it.
2. **Before building a screen**, name the page layout (`references/patterns/page-layouts.md`: overview, list, detail page, split view, main + aside, wizard, empty/result, single card, editor, board, card grid) and the pattern (list/CRUD, settings, form…), and read their files in `references/patterns/`. Pick components from `references/components.md`. Don't ask Jim pixel questions; ask only about direction, ≤ 3 questions, each with a recommendation.
3. **Build** with the kit's components and semantic tokens only.
4. **Before handing over**, run `references/checklist.md`: the guards, light + dark, phone width, keyboard, all five data states. Screenshot what changed.

## Hard rules (non-negotiable unless the project says otherwise)

- Semantic tokens only. No hex, `rgb()`, `bg-white`, `text-gray-*`, `text-[11px]` outside the theme. A new value → a new token, in the theme, with a gallery example.
- One accent colour. Red only for danger/failure, yellow for "needs you". Colour is never the only signal.
- Text ≥ 12px, from the type scale (`text-caption` … `text-hero`). Weights 400/500/600 only on the web; native apps use the platform's scale and title weights (`references/mobile/README.md`).
- The four layout distances (page edge, between sections, between fields, cards) come from `--space-page` / `-section` / `-field` / `-card` (the kit's Page, Section, PageColumns, FieldGroup, Card and StatGrid use them), so the spacing knob reaches every page built from them.
- Touch targets ≥ 44px on touch devices (the kit does this through `pointer: coarse`).
- One primary button per region. Labels are verb + object (「新建项目」), never 「确定」「提交」.
- Overlays come from the kit: Dialog / Drawer / ConfirmDialog / BottomSheet / SideSheet / Popover / DropdownMenu / ContextMenu. A right-click menu is only a shortcut: the same items sit in the ⋯ menu. Never `alert()`, `confirm()`, or a hand-written `fixed inset-0`.
- One drawer at a time; a list object is viewed, edited and created in that drawer, in place (same layout, values become editable). Dialog is for short tasks outside a list; dialog over dialog only for a confirm. A dialog whose content changes (tabs, a list) is `fixed`: the box never resizes.
- User-chosen colours (tags, project colours, chart series) come from the nine categorical pairs, stored by name; they are data, never a second accent.
- Keep anchored overlays portalled. Fit them to the viewport, wrap long identifiers and scroll the results. Only constrain a hint to a panel when needed (`Tooltip collisionBoundary` or `IconButton tooltipBoundary`). Esc dismisses the innermost layer and returns focus to its opener. See `references/patterns/overlays.md`.
- Embedded pages (iframes) ask the host to draw confirms and toasts; one Esc closes one layer.
- Reversible actions run at once and offer Undo; only irreversible ones ask first.
- Updates are told, never imposed: a new version waits for a restart or reload the user chooses; after an update one toast says what's new. Release notes live in the changelog only (`CHANGELOG.md`; a second language in `CHANGELOG.<lang>.md`, item for item), written for the people using the app; CI copies them into releases and update manifests.
- Errors stay where they happened, in plain words, with Retry. Never an auto-dismissing toast for an error, never an error code. Native apps may use the system Alert for a failed action.
- Loading never shows "empty"; failure never looks like "empty". Skeletons are static, appear after 300ms, stay ≥ 600ms.
- Motion 120–240ms, one ease-out curve, no bounce, no decoration; reduced motion keeps fades only.
- Flat: cards are a 1px line, never a shadow; no card inside a card.
- No subtitle sentence under page titles; explanations go behind ⓘ.
- Tables: ≤ 6 default columns, numbers right-aligned with tabular figures, row click → detail drawer (edit in place there), no double-click edit, paginate 20/50/100.
- Light and dark both work; appearance preference is system/light/dark and stored as the preference. The OS "increase contrast" setting is honoured (the theme does it; don't fight it).

A project may replace the whole skin (neutrals, accent, fonts, radius, shadows, motion, icons, brand) — `references/tokens.md`「换一整套皮肤」. The interaction rules above, one accent with its meaning, and the floors (contrast, 12px, 44px, colour never the only signal, reduced motion) stay; the look itself (black and white, flat 1px cards, 120–240ms motion, weights to 600) is the default skin's.

## References

| File | Read when |
| --- | --- |
| `references/principles.md` | Making any judgement call; explaining why |
| `references/tokens.md` | Colours, categorical colours, more contrast, type, in-app text size, spacing tokens, radius, shadow, motion, knobs, presets, shape tokens, the five example skins, the theme studio, dark mode |
| `references/components.md` | Picking or using a component; its sizes and behaviour |
| `references/patterns/overlays.md` | Dialog vs drawer vs sheet vs popover; inspector, command palette; sizes; closing; stacking; embedded pages |
| `references/patterns/feedback.md` | Toast, undo vs confirm, errors, loading, the five data states, rows coming and going in a live list, infinite scroll, upload queue |
| `references/patterns/forms.md` | Fields, validation, submit, selection controls |
| `references/patterns/list-crud.md` | Any list/table page with create, edit, delete |
| `references/patterns/filters.md` | Search and filters on a list; faceted filters |
| `references/patterns/entry-pages.md` | Activation, invite, OAuth consent, sign-in return pages |
| `references/patterns/one-time-secret.md` | API keys and other values shown once |
| `references/patterns/annotations.md` | Select text → comment → thread side panel |
| `references/patterns/settings.md` | Settings and preferences pages |
| `references/patterns/updates.md` | New version ready (restart / reload), "what's new" after an update, writing CHANGELOG.md, release notes in CI |
| `references/patterns/layout.md` | App shell (phone tab bar included), a panel beside the page (notes, comments, an assistant: docked or in a side sheet), workbench shell (rail, secondary column, inspector), page widths, responsive rules |
| `references/patterns/page-layouts.md` | What goes inside a page: overview, detail page, list–detail split, main + aside, wizard, empty and result pages, single-card pages, editor, board, card grid; scroll and sticky rules |
| `references/patterns/content-site.md` | A blog, docs, course or portfolio: rendered Markdown (`.article`), contents and in-page jumps, list pages, photos |
| `references/mobile/README.md` | Any native phone screen: start here; ten rules, where iPhone and Android differ, floors, tokens in an app, versions |
| `references/mobile/chat.md` | A conversation with an assistant in an app: layout, waiting and where reading starts, cards, pictures, message box and keyboard, attachments and share-in, asking from any page, history |
| `references/mobile/navigation.md` | Tab bar or side drawer, system sheets, leaving a sheet, menus and confirmations, going back, which gesture wins |
| `references/mobile/surface.md` | Page tops and safe areas, lists, loading / empty / failed on a phone, text size, themes, toasts, updates, notifications |
| `references/mobile/android.md` | Android only: back and predictive back, edge to edge, one set of pages with two sets of controls, colours, permissions, APKs and updates |
| `references/content.md` | Any visible text; rendering Markdown written by agents or users |
| `references/adoption.md` | Installing into a project, knobs, guards, upgrading, non-React |
| `references/downstream.md` | What the system owns vs a project's skin; the `consumers.json` list; pushing a change down; bringing a project's idea back |
| `references/checklist.md` | Before handing over UI work |
| `references/decisions.md` | Why a default is what it is; where Jim's past projects disagreed |

## Relation to other skills

- `design-in-pencil` / `pencil-to-code`: own the Pencil workflow. When a project uses jim-uiux, its Pencil variables and components mirror this kit (same names, same values).
- `dataviz`: owns charts. Charts use this theme's surfaces and text tokens, and series colours in `CHART_SERIES` order (`lib/categorical.ts`).
- Project `AGENTS.md` / `docs/DESIGN.md`: override this skill where they speak.

## Changing the system

The system evolves. Change a default in one place: theme → component → gallery
example → the reference doc → `references/decisions.md` (why) →
`CHANGELOG.md` and `CHANGELOG.en.md`, item for item (bump the version in `gallery/package.json`) →
`pnpm --dir gallery registry:build` → `pnpm --dir gallery test` and `typecheck` →
before/after → open a pull request (Jim reviews every change); merging to main runs
`.github/workflows/deploy.yml`, which deploys the gallery and registry to
GitHub Pages (`/version.json` shows what is live).

Before/after: for every visual change, screenshot the gallery pages it touches
on main and on the branch, at the widths that matter (desktop, a 375 phone),
light and dark where surfaces or colours change, plus a short mp4 for motion.
`node scripts/pr-assets.mjs <PR number|draft> <files…>` uploads them and prints
markdown for the PR body's 「前后对比」 (README, "Screenshots in pull requests").
Uploads are public for good: gallery sample data only, no private project
names, real data, keys or local paths.

Then carry it downstream (`references/downstream.md`). `consumers.json` lists
the projects built on this system. `pnpm --dir gallery consumers --affected <ref>`
names the projects a change reaches and why; `pnpm --dir gallery consumers`
shows, for each, the version its design doc names and which `@jim` files differ
from the source here (`-` lines are upstream changes it lacks, `+` lines are its
own), then sums up what projects added on top of the kit. Upgrade each project
in its own pull request; `aligned` projects port the change into their own
components. What several projects added is the first candidate to come back
here — the list and the bar are in `references/downstream.md`.
