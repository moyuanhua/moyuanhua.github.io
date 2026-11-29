# moyuanhua.github.io

莫远华的个人站，报告体（v2）：纯白纸面、宋体标题、朱红强调色。
记录「AI 有没有真的落进生意」——实测、复盘、判断，带数字，不带口号。

- **技术栈**：Astro（静态输出）+ Tailwind CSS v4 + `@astrojs/sitemap` + `@astrojs/rss`。无后端、无数据库。
- **AI 可发现性**：构建时自动生成 `/llms.txt`、`/llms-full.txt`、`/agents.md`、`/robots.txt`、`/sitemap-index.xml`、`/rss.xml`；全站带 JSON-LD、canonical、og 标签。
- **部署**：GitHub Pages（user site）。push 到 `main` → Actions 构建 → 发布到 https://moyuanhua.github.io
- **内容真源**：先在 Obsidian 知识库（Git 管理）里收集整理，成文后落进本仓库 `src/content/`。

## 本地开发

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # 产物在 dist/
npm run preview        # 本地预览 dist/
```

## 目录结构

```
src/
  content.config.ts            # 三个集合的 schema
  content/
    posts/*.md                 # 长文：有日期、进 RSS、进时间线
    notes/*.md                 # 短记：一个判断、一段经验，不进时间线
    projects/*.md              # 项目：case study（问题/做法/结果）
  data/career.ts               # 履历时间轴（index 与 resume 共用一处数据）
  layouts/BaseLayout.astro     # 报头 + 页脚 + JSON-LD + og
  pages/
    index.astro                # 导言 + 关键数字 + 最近文章 + 项目 + 履历
    posts/index|[slug].astro
    notes/index|[slug].astro
    projects/index|[slug].astro
    resume.astro               # 时间轴 + case + 踩过的坑
    about.astro
    writing/*.astro            # 旧 /writing/* 的 meta-refresh 跳转页（等搜索引擎消化后删）
    robots.txt.ts / llms.txt.ts / llms-full.txt.ts / agents.md.ts / rss.xml.ts
  styles/global.css            # design tokens + prose 排版
```

## 加内容

**加一篇文章**：复制 `src/content/posts/_template.md`，改名 `<slug>.md`：

```yaml
---
title: 标题
date: 2026-01-01
description: 摘要
type: essay          # essay 长文 | log 构建日志
tags: [独立站]        # 受控词表，每篇 ≤3 个
project: ""          # 可选：关联项目 slug，用于文章 ↔ 项目互证
draft: false
---
```

正文 HTML 优先，直接写 `<section>` / `<p>` / `<h2>`。

**加一条短记**：复制 `src/content/notes/_template.md`。短记 = 一个判断 + 最多两段展开。

**从知识库同步**（Obsidian vault → 这里，零模型、零网络）：

```bash
npm run sync              # 预检：只校验，不写文件
npm run sync -- --write   # 写进 src/content/posts/（status: draft 的会写成 draft: true，不上线）
```

规则固定在 `scripts/sync-vault.mjs` + `scripts/content-taxonomy.json`：正文逐字复制，只按固定规则剥掉
正文自带的 H1 和 `## 待办`；缺 `slug`、日期格式不对、标签不在词表、超过 3 个标签一律报错退出，
**不自动修正**；目标文件已存在且内容不同时拒绝覆盖（`--force` 才覆盖）。

**加一个项目**：在 `src/content/projects/` 新建 `<slug>.md`，正文写 case study
（背景 / 做法 / 结果 / 学到什么）。文章里 `project: <slug>` 会自动在两个页面互挂链接。

## 约定

- 所有内部链接用 `import.meta.env.BASE_URL` 前缀。
- 草稿：frontmatter 里 `draft: true`，渲染时过滤；文件名 `_` 开头不进集合。
- 设计规则：标题宋体、正文黑体、元信息等宽——三种字体各管一件事；唯一强调色朱红
  `#c8402f`；零装饰（不圆角、不阴影、不卡片底色），只用 1px 线。改样式只动
  `src/styles/global.css` 的 token。
- 旧链接 `/writing/*` 由 `src/pages/writing/` 下的跳转页接管；线上观察一两个月后可删。
