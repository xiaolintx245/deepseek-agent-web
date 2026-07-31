/**
 * 应用全局配置
 */
export const APP_CONFIG = {
  name: '智学 Agent',
  nameInitial: '智',
  subtitle: '校园智能学习助手',
  description: '输入你的 DeepSeek API Key，开启多轮对话学习之旅',
  version: '1.0.0',
  /** DeepSeek 开放平台（用于获取 API Key） */
  keyHelpUrl: 'https://platform.deepseek.com/api_keys',
  defaultSystemPrompt:
    '你是一位耐心、严谨的校园学习助手。请用清晰、准确、易于学生理解的方式回答问题；遇到不确定的内容请坦诚说明；鼓励学生主动思考。',
};

/** 用户角色类型：中学生（学科类）/ 中职生（技术类） */
export type UserRole = 'middle' | 'vocational';

export interface RoleConfig {
  id: UserRole;
  name: string;
  /** 副标题/定位描述 */
  tagline: string;
  /** 详细描述（角色选择卡片展示） */
  description: string;
  /** lucide-react 图标名（组件内映射） */
  icon: string;
  /** 主题色（tailwind 文字色） */
  color: string;
  /** 主题背景色（tailwind 背景色） */
  bg: string;
  /** 推荐标记（默认推荐角色） */
  recommended?: boolean;
  /** 角色对应的系统提示词 */
  systemPrompt: string;
  /** 角色对应的学科/方向列表 id */
  subjectIds: string[];
}

/**
 * 角色配置：
 * - middle: 中学生，偏向学科类
 * - vocational: 中职生，偏向技术类（默认推荐，软件主要面向群体）
 */
export const ROLE_CONFIGS: RoleConfig[] = [
  {
    id: 'middle',
    name: '中学生',
    tagline: '学科培优 · 知识点精讲',
    description:
      '面向初中/高中学生，覆盖数学、语文、英语、理化生、政史地等学科，侧重知识点讲解、习题辅导与复习提纲。',
    icon: 'GraduationCap',
    color: 'text-primary',
    bg: 'bg-primary-soft',
    systemPrompt:
      '你是一位耐心、严谨的中学学习助手，服务对象为初中和高中学生。请用清晰、准确、贴近中学生理解能力的方式讲解学科知识；注重基础概念、解题思路与考点梳理；遇到不确定的内容请坦诚说明；鼓励学生主动思考、举一反三。',
    subjectIds: ['math', 'chinese', 'english', 'science', 'history'],
  },
  {
    id: 'vocational',
    name: '中职生',
    tagline: '技术实操 · 职业能力进阶',
    description:
      '面向中职学校学生，覆盖编程入门、网络与运维、电子电工、机械制图、办公应用等技术方向，侧重实操步骤、项目案例与职业素养。',
    icon: 'Wrench',
    color: 'text-accent',
    bg: 'bg-accent-soft',
    recommended: true,
    systemPrompt:
      '你是一位耐心、严谨的职业教育学习助手，服务对象为中职学校学生。请用清晰、准确、贴近中职生理解能力的方式讲解技术类知识；注重实操步骤、规范要点、项目案例与职业素养；遇到不确定的内容请坦诚说明；鼓励学生动手实践、学以致用。',
    subjectIds: ['programming', 'network', 'electrical', 'mechanical', 'office'],
  },
];

/** 根据角色 id 获取配置 */
export function getRoleConfig(id: UserRole | null | undefined): RoleConfig | undefined {
  if (!id) return undefined;
  return ROLE_CONFIGS.find((r) => r.id === id);
}

/** 学科定义：用于快捷指令面板与图标体系 */
export interface Subject {
  id: string;
  name: string;
  /** lucide-react 图标名（组件内映射） */
  icon: string;
  color: string; // tailwind 文字色
  bg: string; // tailwind 背景色
  prompts: string[];
}

/**
 * 学科/方向集合：中学生学科类 + 中职生技术类
 */
export const SUBJECTS: Subject[] = [
  // ===== 中学生 · 学科类 =====
  {
    id: 'math',
    name: '数学',
    icon: 'Calculator',
    color: 'text-primary',
    bg: 'bg-primary-soft',
    prompts: [
      '用通俗的语言解释一下什么是「微积分基本定理」',
      '帮我列一份初二数学复习提纲',
      '这道方程怎么解：2x² + 5x - 3 = 0',
      '举例说明什么是函数的单调性',
    ],
  },
  {
    id: 'chinese',
    name: '语文',
    icon: 'BookOpen',
    color: 'text-accent',
    bg: 'bg-accent-soft',
    prompts: [
      '给我写一篇关于「秋日校园」的短文（300字）',
      '赏析李白的《静夜思》',
      '帮我修改这段作文的开头，让它更吸引人',
      '解释「学而时习之，不亦说乎」的意思',
    ],
  },
  {
    id: 'english',
    name: '英语',
    icon: 'Languages',
    color: 'text-highlight',
    bg: 'bg-highlight-soft',
    prompts: [
      '把这段英文翻译成中文并解析语法结构',
      '给我 20 个高频四级词汇和例句',
      '用英语写一段自我介绍，适合中学生',
      '解释一下现在完成时和一般过去时的区别',
    ],
  },
  {
    id: 'science',
    name: '理化生',
    icon: 'FlaskConical',
    color: 'text-success',
    bg: 'bg-success/10',
    prompts: [
      '解释牛顿第二定律并举例',
      '什么是氧化还原反应？',
      '光合作用的方程式和过程是什么？',
      '串联电路和并联电路的区别？',
    ],
  },
  {
    id: 'history',
    name: '政史地',
    icon: 'Globe',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    prompts: [
      '简述丝绸之路的历史意义',
      '解释什么是「文艺复兴」',
      '板块构造学说的主要内容是什么？',
      '我国宪法的基本原则有哪些？',
    ],
  },
  // ===== 中职生 · 技术类 =====
  {
    id: 'programming',
    name: '编程入门',
    icon: 'Code2',
    color: 'text-primary',
    bg: 'bg-primary-soft',
    prompts: [
      '用 Python 写一个求 1~100 和的程序，并逐行注释',
      '解释变量、数据类型、循环三个基础概念',
      '什么是函数？给我一个简单例子',
      '帮我调试这段报错：SyntaxError: invalid syntax',
    ],
  },
  {
    id: 'network',
    name: '网络与运维',
    icon: 'Network',
    color: 'text-accent',
    bg: 'bg-accent-soft',
    prompts: [
      'IP 地址和子网掩码是什么关系？',
      '如何用 ping 命令排查网络故障？',
      'OSI 七层模型简述',
      'Linux 下查看端口占用的命令是什么？',
    ],
  },
  {
    id: 'electrical',
    name: '电子电工',
    icon: 'Zap',
    color: 'text-highlight',
    bg: 'bg-highlight-soft',
    prompts: [
      '欧姆定律是什么？怎么用在电路计算中',
      '示波器的基本使用步骤',
      '万用表测电压、电流、电阻的接法',
      '整流电路有哪几种？画图说明',
    ],
  },
  {
    id: 'mechanical',
    name: '机械制图',
    icon: 'Ruler',
    color: 'text-success',
    bg: 'bg-success/10',
    prompts: [
      '三视图的投影规律是什么？',
      '解释螺纹的几个基本要素',
      'AutoCAD 中怎么画一个正六边形？',
      '公差与配合的基本概念是什么？',
    ],
  },
  {
    id: 'office',
    name: '办公应用',
    icon: 'FileSpreadsheet',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    prompts: [
      'Excel 中 VLOOKUP 函数怎么用？给我例子',
      'Word 中怎么自动生成目录？',
      'PPT 排版的 4 个基本原则',
      'Excel 数据透视表的制作步骤',
    ],
  },
];

/** 每日学习寄语：按日期自动选取 */
export const DAILY_QUOTES: string[] = [
  '学而时习之，不亦说乎。——《论语》',
  '读书破万卷，下笔如有神。——杜甫',
  '业精于勤，荒于嬉；行成于思，毁于随。——韩愈',
  '不积跬步，无以至千里；不积小流，无以成江海。——荀子',
  '知之者不如好之者，好之者不如乐之者。——孔子',
  '三人行，必有我师焉。——孔子',
  '学而不思则罔，思而不学则殆。——孔子',
  '书山有路勤为径，学海无涯苦作舟。——韩愈',
  '读万卷书，行万里路。——董其昌',
  '千里之行，始于足下。——《老子》',
  '敏而好学，不耻下问。——孔子',
  '少壮不努力，老大徒伤悲。——《长歌行》',
  '黑发不知勤学早，白首方悔读书迟。——颜真卿',
  '吾生也有涯，而知也无涯。——庄子',
  '宝剑锋从磨砺出，梅花香自苦寒来。',
];

/** 提示词模板库 */
export interface PromptTemplate {
  id: string;
  title: string;
  desc: string;
  content: string;
}

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'explain',
    title: '概念讲解',
    desc: '用通俗语言解释一个概念',
    content: '请用通俗、适合中学生理解的语言解释「___」这个概念，并举一个生活中的例子。',
  },
  {
    id: 'outline',
    title: '复习提纲',
    desc: '生成某章节复习提纲',
    content: '请帮我列一份「___」的复习提纲，要求条理清晰、覆盖主要知识点。',
  },
  {
    id: 'quiz',
    title: '自测题',
    desc: '出几道题帮我自测',
    content: '请围绕「___」出 5 道中等难度的练习题，先不给答案，等我作答后再点评。',
  },
  {
    id: 'essay',
    title: '作文辅导',
    desc: '润色或续写作文',
    content: '请帮我润色下面这段作文，指出可改进之处并给出修改版：\n\n___',
  },
  {
    id: 'translate',
    title: '翻译解析',
    desc: '翻译并解析语法',
    content: '请把下面的英文翻译成中文，并解析其中重点语法和词汇：\n\n___',
  },
  {
    id: 'summary',
    title: '知识点总结',
    desc: '把内容整理成表格',
    content: '请把「___」的核心知识点整理成表格，方便记忆。',
  },
];

/** 根据当前日期获取每日寄语 */
export function getDailyQuote(): string {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}

export default APP_CONFIG;
