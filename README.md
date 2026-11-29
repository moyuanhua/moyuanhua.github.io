# moyuanhua.github.io

极简个人站：记录「AI 怎么改变独立站生意」——AI 搜索可见度（GEO）与电商 AI 售前客服。

- **技术栈**：Astro（静态输出）+ Tailwind CSS v4 + `@astrojs/sitemap`。无后端、无数据库。
- **AI 可发现性**：构建时自动生成 `/llms.txt`、`/llms-full.txt`、`/agents.md`、`/robots.txt`、`/sitemap-index.xml`；全站带 JSON-LD、canonical、og 标签。
- **部署**：GitHub Pages（user site）。push 到 `main` → Actions 构建 → 发布到 https://moyuanhua.github.io
- **内容**：`src/content/` 下的 Markdown，正文可直接写 HTML。内容真源在 Obsidian 知识库，经同步脚本落进仓库。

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
  content/
    projects/*.md              # 项目：frontmatter + 正文 = case study
    writing/*.md               # 文章 / 笔记（手写）
  layouts/BaseLayout.astro
  pages/
    index.astro                # 首页：定位 + 最新文章 + 精选项目 + 联系
    projects/index.astro       # 项目列表
    projects/[slug].astro      # 项目详情
    writing/index.astro        # 文章列表
    writing/[slug].astro       # 文章详情
    about.astro                # 关于
    404.astro                  # 404
    robots.txt.ts              # → /robots.txt
    llms.txt.ts                # → /llms.txt（给 LLM 的内容索引）
    llms-full.txt.ts           # → /llms-full.txt（所有文章全文）
    agents.md.ts               # → /agents.md（给 AI Agent 的站点说明）
  styles/global.css            # 设计 token + prose 排版
public/
.github/workflows/
  deploy.yml                   # 构建 + 发布 GitHub Pages
```

## 加内容

**加一个项目**：在 `src/content/projects/` 新建 `<slug>.md`：

```yaml
---
title: 项目名
tagline: 一句话（会显示在详情页）
description: 一两句（会显示在卡片）
role: 作者
period: 2026
stack: [TypeScript]
status: active        # active | paused | archived
repo: https://github.com/...
featured: true
order: 1
---
```

正文写 case study（背景 / 做法 / 结果 / 学到什么），可以直接用 HTML。

**加一篇文章**：复制 `src/content/writing/_template.md`，改名成 `<slug>.md`（文件名以 `_` 开头不会被发布）：

```yaml
---
title: 标题
date: 2026-01-01
updated: 2026-01-01        # 可选：有实质修改时填，显示「更新于」
description: 摘要
type: essay                # essay 长文 | note 短记 | log 构建日志
tags: [ai]                 # 受控词表，每篇 ≤3 个
---
```

## 约定

- 所有内部链接用 `import.meta.env.BASE_URL` 前缀。
- 草稿：frontmatter 里 `draft: true`，各页面渲染时过滤。
- 单强调色（teal）、圆角 `rounded-[6px]`、字体 Geist；改样式只动 `src/styles/global.css` 的 token。
