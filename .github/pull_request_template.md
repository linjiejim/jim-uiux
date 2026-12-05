## 为什么

<!-- 起因：哪个项目、哪次反馈、缺了什么。私有项目只写「一个私有项目」，不点名（references/downstream.md）。 · What prompted it: which project, which feedback, what was missing. A private project is "a private project", never named. -->

## 改了什么

<!-- 新增或改动的组件、token、规范，每项一句「干什么用」（多的话用表格）；改了哪些文档；发版相关：中英文更新记录、gallery/package.json 的版本、registry:build。 · What was added or changed (components, tokens, rules), one line each on what it is for (a table when there are many); which docs changed; release: both changelogs, the version in gallery/package.json, registry:build. -->

## 前后对比

<!-- 有视觉改动就放 main 和这个分支的截图：改到的 gallery 页面，相关的宽度（桌面、375 的手机），底色或颜色变了的加深色，动效录一小段 mp4。`node scripts/pr-assets.mjs <PR号|draft> before.png after.png demo.mp4` 打印能贴在这里的 markdown（README.zh-CN.md「PR 里的截图和录屏」）。传上去就公开：只放 gallery 的样例数据，不放私有项目的名字、真实数据、密钥、本机路径。从 fork 提的 PR 直接把图拖进来。没有视觉改动就删掉这一节。 · For any visual change, screenshots from main and from this branch: the gallery pages it touches, at the widths that matter (desktop, a 375 phone), dark too where surfaces or colours change, and a short mp4 for motion. `node scripts/pr-assets.mjs <PR number|draft> before.png after.png demo.mp4` prints the markdown to paste here (README.md, "Screenshots in pull requests"). Uploads are public: gallery sample data only, no private project names, real data, keys or local paths. From a fork, drag the images in. No visual change: delete this section. -->

## 验证

<!-- 跑了什么、结果：`pnpm --dir gallery test`（几个通过、新增了哪些）、`typecheck`、`registry:build` 之后没有未提交的改动；e2e 在 CI 上跑，截图基线变了用 `pnpm e2e:baselines` 重做。 · What ran and what came out: `pnpm --dir gallery test` (how many pass, which are new), `typecheck`, nothing left uncommitted after `registry:build`; e2e runs in CI, and changed screenshot baselines are remade with `pnpm e2e:baselines`. -->
