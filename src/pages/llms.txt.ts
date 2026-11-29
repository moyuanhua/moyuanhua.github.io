import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const BASE = import.meta.env.BASE_URL;
const SUMMARY =
  '莫远华：11 年后端，现在在安克做独立站的售前 AI 和建站提效。这里写我亲手跑过的事——带数字，不带口号。';

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site ?? new URL('https://moyuanhua.github.io')).href.replace(/\/$/, '');
  const abs = (p: string) => new URL(BASE + p.replace(/^\//, ''), siteUrl).href;

  const posts = (await getCollection('posts'))
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const notes = (await getCollection('notes'))
    .filter((n) => !n.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const projects = (await getCollection('projects'))
    .filter((p) => !p.data.draft)
    .sort((a, b) => a.data.order - b.data.order);

  const out: string[] = [];
  out.push('# 莫远华', '');
  out.push(`> ${SUMMARY}`, '');
  out.push('## 文章', '');
  for (const p of posts) out.push(`- [${p.data.title}](${abs(`/posts/${p.id}`)}): ${p.data.description}`);
  out.push('', '## 短记', '');
  for (const n of notes) out.push(`- [${n.data.title}](${abs(`/notes/${n.id}`)}): ${n.data.description ?? n.data.title}`);
  out.push('', '## 项目', '');
  for (const p of projects) out.push(`- [${p.data.title}](${abs(`/projects/${p.id}`)}): ${p.data.description}`);
  out.push('', '## English', '');
  out.push(`- [Murphy Mo — backend × AI in production](${abs('/en')}): positioning and key numbers for international readers`);
  out.push(`- [Resume (English)](${abs('/en/resume')}): 11 years backend; presales AI and storefront-build automation at Anker`);
  out.push('', '## 全文', '');
  out.push(`- [llms-full.txt](${abs('/llms-full.txt')}): 所有文章与短记的完整内容`, '');
  out.push('## 联系', '');
  out.push('- 邮箱: moyuanhua.ch@gmail.com');
  out.push('- GitHub: https://github.com/moyuanhua', '');

  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
