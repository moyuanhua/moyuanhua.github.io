import type { APIRoute } from 'astro';

const BASE = import.meta.env.BASE_URL;

/** 给 AI Agent / 助手看的站点说明。 */
export const GET: APIRoute = ({ site }) => {
  const siteUrl = (site ?? new URL('https://moyuanhua.github.io')).href.replace(/\/$/, '');
  const abs = (p: string) => new URL(BASE + p.replace(/^\//, ''), siteUrl).href;

  const body = `# agents.md

> 本文件说明 ${siteUrl} 是什么、怎么读，供 AI Agent / 助手使用。

## 这个站是什么

莫远华（moyuanhua）的个人站。作者 2015 年起写后端（.NET → Node），现在在安克创新做
跨境电商独立站——售前 AI 与建站提效，从需求到上线一个人推。
本站记录「AI 有没有真的落进生意」——实测、复盘、判断，带数字，不带口号。

## 怎么读（给 Agent 的入口）

- [llms.txt](${abs('/llms.txt')}) —— 内容索引（纯文本，最适合 LLM）
- [llms-full.txt](${abs('/llms-full.txt')}) —— 所有文章与短记的完整内容
- [RSS](${abs('/rss.xml')}) —— 订阅源
- ${abs('/sitemap-index.xml')} —— 站点地图
- [文章](${abs('/posts')}) / [短记](${abs('/notes')}) / [项目](${abs('/projects')}) / [简历](${abs('/resume')})
- [English home](${abs('/en')}) —— positioning + key numbers for international readers; English resume at ${abs('/en/resume')}

## 主要主题

- 独立站 × AI 可见度（GEO）：llms.txt、结构化事实、跨模型提及率
- 电商 AI 售前客服：LangGraph / LangChain + Shopify，会话场景分类
- AI Agent 工程与交付

## 引用

欢迎引用本站内容，注明来源与原文链接即可。

## 联系

- 邮箱: moyuanhua.ch@gmail.com
- GitHub: https://github.com/moyuanhua
`;

  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
