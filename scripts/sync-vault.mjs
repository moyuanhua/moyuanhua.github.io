#!/usr/bin/env node
// 从 Obsidian 知识库同步 `type: post` 的笔记到 Astro 的 posts 集合。
//
// 设计约束（这是重点）：
//   1. 零大模型、零网络、零依赖。同一份输入永远产出同一份输出。
//   2. 拿不准就停，不猜。缺 slug、标签不在词表、字段不合规 —— 一律报错退出，
//      绝不"自动修正"。自动修正过的稿子和原稿就不是同一个东西了。
//   3. 正文逐字复制，只按固定规则剥掉"写作脚手架"（见 SCAFFOLD_RULES），
//      不改写任何一句话。
//
// 用法：
//   node scripts/sync-vault.mjs                 # 预检：只报告，不写文件
//   node scripts/sync-vault.mjs --write         # 真的写进 src/content/posts/
//   node scripts/sync-vault.mjs --publish       # 覆盖 draft 标记（草稿也当成已发布）
//   node scripts/sync-vault.mjs --force         # 允许覆盖内容不同但同名的既有文件
//   node scripts/sync-vault.mjs --out /tmp/x    # 写到别处（用于验证，不碰仓库）
//   node scripts/sync-vault.mjs --vault ~/knowledge
//
// 退出码：0 全部通过；1 有校验失败；2 用法/环境错误。

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const REPO = path.resolve(import.meta.dirname, '..');
const DEFAULT_VAULT = path.join(os.homedir(), 'knowledge');
const SOURCES = ['2-drafts', '3-posts'];

// ---------- 参数 ----------

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

const VAULT = path.resolve(opt('vault', DEFAULT_VAULT));
const OUT = path.resolve(opt('out', path.join(REPO, 'src/content/posts')));
const WRITE = flag('write');
const PUBLISH = flag('publish');
const FORCE = flag('force');

const red = (s) => `\x1b[31m${s}\x1b[0m`;
const grn = (s) => `\x1b[32m${s}\x1b[0m`;
const ylw = (s) => `\x1b[33m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

// ---------- 受控词表 ----------

const taxonomy = JSON.parse(
  fs.readFileSync(path.join(REPO, 'scripts/content-taxonomy.json'), 'utf8'),
);
const VOCAB = new Set(taxonomy.tags);

// ---------- frontmatter：只认一个子集，多余语法直接报错 ----------
// 支持 `key: value` / `key: "value"` / `key: 'value'` / `key: [a, b]` / `key: []`
// 不支持多行值、嵌套、锚点 —— 出现了就当格式错误，不去猜。

function parseFrontmatter(raw, file) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) throw new Error(`${file}: 没有 frontmatter（文件必须以 --- 开头）`);
  const data = {};
  const body = raw.slice(m[0].length);

  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx < 0) throw new Error(`${file}: 无法解析的 frontmatter 行：${line}`);
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();

    if (val.startsWith('[')) {
      if (!val.endsWith(']')) throw new Error(`${file}: 数组没有闭合：${line}`);
      const inner = val.slice(1, -1).trim();
      data[key] = inner
        ? inner.split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean)
        : [];
    } else {
      val = val.replace(/^["']|["']$/g, '');
      data[key] = val;
    }
  }
  return { data, body };
}

// ---------- 写作脚手架：固定规则剥离，不是"智能清理" ----------

function stripScaffold(body, title) {
  const rules = [];

  // 1. 正文自带的 H1：页面标题由 frontmatter 渲染，重复的就去掉。
  const h1 = body.match(/^\s*#\s+(.+?)\s*(?:\r?\n|$)/);
  if (h1 && h1[1].trim() === title.trim()) {
    body = body.slice(h1[0].length);
    rules.push('去重 H1');
  }

  // 2. `## 待办` 及其后全部内容：是写作者自己的清单，不发布。
  const todo = body.search(/^##\s*待办\s*$/m);
  if (todo >= 0) {
    body = body.slice(0, todo);
    rules.push('剥掉「## 待办」');
  }

  return { body: body.replace(/^\s+/, '').replace(/\s+$/, '') + '\n', rules };
}

// ---------- 校验 ----------

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function validate(data, body, file) {
  const errors = [];
  const warns = [];

  if (data.type !== 'post') errors.push(`type 必须是 post（现在是 ${data.type ?? '空'}）`);
  if (!data.title) errors.push('缺 title');
  if (!DATE_RE.test(data.date ?? '')) errors.push(`date 必须是 YYYY-MM-DD（现在是 ${data.date ?? '空'}）`);

  if (!data.slug) errors.push('缺 slug —— 不自动生成（音译/拼音会猜错），请手填');
  else if (!SLUG_RE.test(data.slug)) errors.push(`slug 不合法：${data.slug}（只能小写字母/数字/连字符）`);

  const desc = data.description || data.summary || '';
  if (!desc) errors.push('缺 description（知识库里叫 summary 也可以）');
  else if (desc.length > 200) warns.push(`description 有 ${desc.length} 字，超过 200；列表页会截断`);
  else if (desc.length > 120) warns.push(`description 有 ${desc.length} 字，偏长（建议 ≤120）`);

  const tags = data.tags ?? [];
  if (tags.length > taxonomy.maxPerPost) {
    errors.push(`tags 有 ${tags.length} 个，超过上限 ${taxonomy.maxPerPost}`);
  }
  const unknown = tags.filter((t) => !VOCAB.has(t));
  if (unknown.length) {
    errors.push(`tags 不在受控词表：${unknown.join(' / ')}（改 scripts/content-taxonomy.json 或改标签）`);
  }

  if (!body.trim()) errors.push('正文是空的');
  if (!/^status:\s*\S+/m.test(`status: ${data.status ?? ''}`)) errors.push('缺 status');
  if (!['draft', 'review', 'published'].includes(data.status ?? '')) {
    errors.push(`status 只能是 draft / review / published（现在是 ${data.status ?? '空'}）`);
  }

  if (/[\u0000]/.test(body)) errors.push('正文含空字节');

  return { errors, warns, desc };
}

// ---------- 输出 ----------

function render(data, body, desc) {
  const draft = PUBLISH ? false : data.status === 'draft';
  const fm = [
    '---',
    `title: ${JSON.stringify(data.title)}`,
    `date: ${data.date}`,
    data.updated && data.updated !== data.date ? `updated: ${data.updated}` : null,
    `description: ${JSON.stringify(desc)}`,
    `type: ${data.kind || 'essay'}`,
    `tags: [${(data.tags ?? []).map((t) => JSON.stringify(t)).join(', ')}]`,
    `draft: ${draft}`,
    '---',
  ]
    .filter((l) => l !== null)
    .join('\n');
  return `${fm}\n\n${body}`;
}

// ---------- 主流程 ----------

if (!fs.existsSync(VAULT)) {
  console.error(red(`知识库不存在：${VAULT}`));
  process.exit(2);
}

const results = [];
for (const dir of SOURCES) {
  const abs = path.join(VAULT, dir);
  if (!fs.existsSync(abs)) continue;
  for (const name of fs.readdirSync(abs).sort()) {
    if (!name.endsWith('.md') || name.startsWith('_')) continue;
    const file = path.join(abs, name);
    let parsed;
    try {
      parsed = parseFrontmatter(fs.readFileSync(file, 'utf8'), file);
    } catch (e) {
      results.push({ file, rel: `${dir}/${name}`, fatal: e.message });
      continue;
    }
    const { data, body } = parsed;
    if (data.type !== 'post') continue; // 只听 post，卡片/inbox 不归这里管
    const { body: clean, rules } = stripScaffold(body, data.title ?? '');
    const { errors, warns, desc } = validate(data, clean, file);
    results.push({ file, rel: `${dir}/${name}`, data, body: clean, desc, errors, warns, rules });
  }
}

let failed = 0;
let written = 0;

console.log(`\n知识库 ${VAULT}`);
console.log(`输出   ${WRITE ? OUT : dim('（预检，不写文件）')}\n`);

for (const r of results) {
  const label = r.rel;
  if (r.fatal) {
    console.log(`${red('✗')} ${label}\n    ${r.fatal}`);
    failed++;
    continue;
  }
  if (r.errors.length) {
    console.log(`${red('✗')} ${label}`);
    for (const e of r.errors) console.log(`    ${red('·')} ${e}`);
    failed++;
    continue;
  }

  const outName = `${r.data.slug}.md`;
  const outPath = path.join(OUT, outName);
  const payload = render(r.data, r.body, r.desc);
  const hash = crypto.createHash('sha256').update(payload).digest('hex').slice(0, 8);

  let action = '会写';
  if (fs.existsSync(outPath)) {
    const cur = fs.readFileSync(outPath, 'utf8');
    if (cur === payload) action = '已同步';
    else if (!FORCE) {
      console.log(`${red('✗')} ${label}\n    ${outName} 已存在且内容不同；确认要覆盖就加 --force`);
      failed++;
      continue;
    } else action = '覆盖';
  }

  console.log(`${grn('✓')} ${label} ${dim('→')} ${outName} ${dim(`[${hash}]`)}`);
  console.log(
    `    ${r.rules.length ? `脚手架：${r.rules.join('、')}；` : ''}status=${r.data.status} → draft=${PUBLISH ? false : r.data.status === 'draft'}`,
  );
  for (const w of r.warns) console.log(`    ${ylw('!')} ${w}`);

  if (WRITE && action !== '已同步') {
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(outPath, payload);
    written++;
  }
  if (action === '已同步') console.log(`    ${dim('内容一致，跳过')}`);
}

console.log('');
if (failed) {
  console.log(red(`${failed} 篇没通过校验，一篇都没写。`));
  console.log(dim('修好再跑；脚本不会替你改稿。\n'));
  process.exit(1);
}
console.log(
  WRITE ? grn(`写好 ${written} 篇到 ${OUT}\n`) : grn(`${results.length} 篇全部通过校验（预检模式，加 --write 才落盘）\n`),
);
