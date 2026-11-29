import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// ─────────────────────────────────────────────────────────────
// 内容模型 v2：posts 长文 / notes 短记 / projects 项目。
// 文件名以 _ 开头 = 模板，不进集合（glob 的 [^_]* 排除）。
// ─────────────────────────────────────────────────────────────

// 长文：有日期、进 RSS、进时间线。正文 HTML 优先。
const posts = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    // 有实质修改时才填 updated；用于展示「更新于」。
    updated: z.coerce.date().optional(),
    description: z.string(),
    // essay 长文 / log 构建日志。
    type: z.enum(['essay', 'log']).optional().default('essay'),
    // 受控词表：每篇 ≤3 个。
    tags: z.array(z.string()).optional().default([]),
    // 关联项目 slug（projects 集合的 id）。用于文章 ↔ 项目互证。
    project: z.string().optional(),
    draft: z.boolean().optional().default(false),
  }),
});

// 短记：一个判断、一段经验，不进时间线。知识密度最高的一层。
const notes = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional().default([]),
    // 这条判断最早从哪来的（可选）。
    source: z.string().optional(),
    draft: z.boolean().optional().default(false),
  }),
});

// 项目 = 亲手做出来的东西。正文是 case study（问题 / 做法 / 结果）。
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    description: z.string(),
    role: z.string().optional(),
    period: z.string().optional(),
    stack: z.array(z.string()).optional().default([]),
    status: z.enum(['active', 'paused', 'archived']).optional().default('active'),
    repo: z.string().optional(),
    live: z.string().optional(),
    featured: z.boolean().optional().default(false),
    order: z.number().optional().default(0),
    draft: z.boolean().optional().default(false),
  }),
});

export const collections = { posts, notes, projects };
