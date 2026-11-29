// 履历时间轴。index 取前 3 条，resume 全量渲染——一处维护。
export interface CareerEntry {
  period: string;
  org: string;
  role?: string;
  desc?: string;
  bullets?: string[];
  current?: boolean;
}

export const career: CareerEntry[] = [
  {
    period: '2021.12 — 至今',
    org: '安克创新 Anker',
    role: '软件工程师（后端）· 独立站 DTC',
    desc: '售前 AI 与建站 AI，从需求到上线一个人推。',
    bullets: [
      '独立站售前 AI：会话场景分类、售后问题转售前推荐、内容缺口反推。',
      '建站 AI：流程基线、单点自动化到链路自动化、用评测集做回归。',
    ],
    current: true,
  },
  {
    period: '2019.05 — 2021.07',
    org: '西安图灵网络技术',
    role: 'Node.js 后端组长 · 带 6 人',
    bullets: [
      '社区约号系统：排期、号源、并发控制。',
      '婴幼儿健康咨询的在线问诊：在线聊天 + 问诊，公司自有营养师接诊。',
    ],
  },
  {
    period: '2018.12 — 2019.04',
    org: '西安哈勃信息技术',
    role: '技术合伙人（自己创业）· 3 人团队',
    bullets: [
      '面向中小培训机构的课程预约小程序，从 0 到上线约三个月。',
      '没跑通：合作机构放鸽子，团队没有推广能力。',
    ],
  },
  {
    period: '2017.06 — 2018.11',
    org: '上海三高计算机中心（股份）',
    role: '.NET 开发',
  },
  {
    period: '2015.06 — 2017.03',
    org: '上海航天动力科技工程',
    role: '软件开发',
  },
];

export const education = '上海第二工业大学 · 计算机科学与技术 · 本科（全日制）· 2011.09 – 2015.06';

export const skills = [
  '后端：Node / TypeScript，Go 写过服务；接口、长连接、数据一致性。',
  'AI 应用：LangGraph / LangChain、RAG、Agent 工具调用与兜底、评测集。',
  '业务：Shopify 独立站、DTC、售前会话系统。',
  '交付：把模糊需求拆成能做的范围，判断什么先做什么不做。',
];
