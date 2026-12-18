# Vitus213's Blog

## 写文章

在 `content/` 下按主题和系列建目录。每篇文章直接写成一个 Markdown 文件，例如 `content/computer-science/csapp/lab9.md`。同系列的图片放在相邻的 `assets/` 目录。

```md
---
title: 实验笔记
description: 记录实验思路与结果
date: 2026-12-18
slug: csapp-lab9
---

![实验结果](./assets/lab9-result.png)
```

`slug` 决定 `/blog/` 后的网址，建议保持唯一且不随文件移动而改变。省略时，Astro 根据相对路径生成网址。文章按日期倒序排列，同日文章可用 `dayOrder` 指定先后，默认值为 0，较小的排在前面。`draft: true` 会从站点和 RSS 排除文章，公开仓库仍能看到源文件。

## 系列与阅读设置

`content/分类/系列/文章.md` 会自动出现在分类、系列和时间归档中。系列内按文件名自然排序，`lab2` 在 `lab10` 前。需要置顶的章节可以写 `order: 1`，有序号的文章排在未指定序号的文章前。`tags: [Linux, Rust]` 生成标签页并参与相关文章推荐，`updated: 2026-12-18` 显示更新日期。

目录默认收录正文的一至三级标题，少于三个标题时隐藏。可用 `toc: true` 或 `toc: false` 单独控制。`layoutMode: reading` 默认收起两侧导航。读者可以通过页顶的 Aa 切换专注模式、字号、栏宽和主题色。按 Ctrl / ⌘ + K 搜索。阅读位置和显示偏好仅保存在当前浏览器。

全站右上角的 Aa 可调整背景和强度。自动模式为首页和技术文章搭配点阵与柔光，列表只显示点阵，生活类文章使用暖色纸纹。专注阅读和打印会隐藏背景。正文默认优先使用本机的霞鹜文楷屏幕阅读版，也可选择宋体或黑体。没有安装相应字体时，浏览器按系统可用字体回退。

公式使用 `$2^b$` 或独立成行的 `$$` 包裹。流程图用 `mermaid` 代码围栏。提示框用 GitHub 风格的引用块，例如下面这样。

```md
> [!TIP]
> 图片放在同系列的 assets 目录里。
```

站点菜单、显示名称和阅读默认值在 `src/consts.ts`，页面宽度、边距和主题色在 `src/styles/global.css`。Pagefind 在 `pnpm build` 时更新索引，开发模式使用上一次构建的索引。

宽屏下左右目录等宽留位，正文独立居中。浏览器最大化且支持 `mozInnerScreenX` 时，默认按网页在窗口中的位置补偿浏览器侧栏。其他浏览器默认按网页居中，使用左侧垂直标签栏时可在 Aa 的「居中」里选「左侧栏」。分屏时始终按网页居中。

### 全站配色

Aa 内的「外观」决定明暗，「配色」决定整套色板。默认 [Catppuccin Latte / Mocha](https://catppuccin.com/palette/)，另有 [Gruvbox Light / Dark](https://github.com/morhetz/gruvbox/blob/master/colors/gruvbox.vim)、[Tokyo Night Day / Night](https://github.com/folke/tokyonight.nvim/tree/main/extras/tailwindv4) 和 [Alucard / Dracula](https://github.com/dracula/dracula-theme#color-palette)。切换配色会保留背景纹理、强度和排版。

`src/lib/palettes.mjs` 在构建时按语义生成颜色变量，必要时调整前景色亮度，为淡色选中背景留出对比度余量。代码使用 Shiki 的 Catppuccin 分词配色映射到同一组变量。

## 个人资料与订阅

在 `src/consts.ts` 维护公开资料。`src/content/projects/` 的 `role` 标明参与身份，`summary` 写项目用途，`description` 写个人贡献。设置 `order` 选入首页，`pull` 填代表性 PR 编号。经历和文章里的 `project` 填项目文件名（不含 `.md`），对应项目页会显示关联内容。

`src/content/work/` 和 `src/content/education/` 同时生成经历页和 `/resume.pdf`。只填写适合公开的信息。首页的实习摘要、完整时间轴和 PDF 在下次构建时一起更新，无需上传私有简历。

全站订阅位于 `/rss.xml`。每个分类页有独立 RSS，例如 `/categories/engineering/rss.xml`。中文长文按实际使用的字符加载站内托管的霞鹜文楷分片。

## 本地预览

使用 Node.js 24 和 `package.json` 指定的 pnpm 版本，或运行 `nix develop` 进入开发环境。运行 `pnpm install --frozen-lockfile` 安装依赖，`pnpm dev` 预览，`pnpm lint` 和 `pnpm build` 检查并构建。

## License

[![License: CC BY-NC-SA 4.0](https://licensebuttons.net/l/by-nc-sa/4.0/80x15.png)](https://creativecommons.org/licenses/by-nc-sa/4.0/)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
