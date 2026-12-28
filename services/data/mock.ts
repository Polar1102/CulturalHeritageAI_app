import { PLAZA_WORKS } from "@/constants/plaza";
import { RECOGNITION_DEMO_RESULT } from "@/constants/recognition";
import type { HeritageCategory } from "@/types";
import { readJson, writeJson } from "@/services/storage/json-storage";

import type {
  HeritageDataService,
  KnowledgeDraft,
  KnowledgeTheme,
  PersonalWork,
  RecognitionHistoryItem,
  RecognitionResultView,
  SavePersonalWork,
  WorkQuery,
} from "./types";

const FACE_IMAGE = require("@/assets/images/heritage-home-mask.png");
const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");
const EMBROIDERY_IMAGE = require("@/assets/images/plaza-suzhou-embroidery.png");

const CATEGORY_LABELS: Record<HeritageCategory, string> = {
  ceramic: "瓷器",
  embroidery: "刺绣",
  face: "脸谱",
};

const KNOWLEDGE_THEMES: Record<HeritageCategory, KnowledgeTheme> = {
  face: {
    background: FACE_IMAGE,
    summary: "红色在传统文化中象征正气与力量，代表赤胆忠心与无畏勇武。在京剧脸谱艺术中，红色用于塑造关羽等忠勇人物形象，凸显其刚烈正直、重义守信的性格特征。",
    cards: [
      { description: "解析关羽脸谱的色彩、图案与象征意义，理解红色脸谱背后的文化逻辑。", image: FACE_IMAGE, label: "知识卡片", title: "关羽脸谱解析", tone: "gold" },
      { description: "清代官窑青花云龙纹典型器，纹饰寓意祥瑞威仪。", image: VASE_IMAGE, label: "相关作品", title: "清代青花云龙盘", tone: "green" },
      { conceptText: "忠\n勇", description: "体现忠诚、勇敢与担当的传统文化精神。", label: "文化概念", title: "忠勇意象", tone: "red" },
    ],
    graph: ["关羽脸谱", "青花瓷", "云纹", "忠勇精神", "三国文化"],
  },
  ceramic: {
    background: VASE_IMAGE,
    summary: "青花瓷以钴料在瓷胎上绘制纹样，经透明釉覆盖后高温烧成。清代青花器在胎釉、发色与构图上趋于成熟，龙纹常与云气、海水等组合。",
    cards: [
      { description: "从胎釉、青花发色与器型入手，理解清代青花瓷的典型鉴识特征。", image: VASE_IMAGE, label: "知识卡片", title: "清代青花瓷鉴识", tone: "gold" },
      { description: "云龙纹以流动云气衬托龙形，构成代表性的祥瑞图式。", image: VASE_IMAGE, label: "相关作品", title: "青花云龙纹梅瓶", tone: "green" },
      { conceptText: "祥\n瑞", description: "器物纹样借自然形象表达平安、昌盛与秩序。", label: "文化概念", title: "祥瑞意象", tone: "red" },
    ],
    graph: ["青花瓷", "清代", "景德镇", "云龙纹", "钴料"],
  },
  embroidery: {
    background: EMBROIDERY_IMAGE,
    summary: "传统刺绣以针线塑造纹样与层次，不同绣种通过套针、抢针、平针等技法表现细腻过渡，使花鸟、云气与祥瑞主题形成独特的地域风格。",
    cards: [
      { description: "识别传统刺绣中的针法、构图和丝线光泽。", image: EMBROIDERY_IMAGE, label: "知识卡片", title: "传统刺绣针法解析", tone: "gold" },
      { description: "花鸟题材通过细密丝线与层次晕染，呈现苏绣清雅细腻的特征。", image: EMBROIDERY_IMAGE, label: "相关作品", title: "苏绣花鸟图屏风", tone: "green" },
      { conceptText: "如\n意", description: "云纹以舒展连续的形态象征祥瑞绵延。", label: "文化概念", title: "云纹寓意", tone: "red" },
    ],
    graph: ["刺绣云纹", "苏绣", "花鸟", "吉祥寓意", "丝线技法"],
  },
};

const WORKS_STORAGE_KEY = "@heritage-insight/personal-works/v1";
const KNOWLEDGE_STORAGE_KEY = "@heritage-insight/knowledge-drafts/v1";

const DEFAULT_PERSONAL_WORKS: PersonalWork[] = [
  { category: "ceramic", categoryLabel: "瓷器", description: "青花龙纹以流动云气衬托龙形，呈现传统器物中的秩序与祥瑞寓意。", id: "dragon-vase", image: VASE_IMAGE, likes: 328, saves: 156, title: "青花龙纹梅瓶", views: 1268, visibility: "public" },
  { category: "embroidery", categoryLabel: "刺绣", description: "以细密丝线表现花鸟姿态，呈现苏绣清雅细腻的艺术特征。", id: "embroidered-bird", image: EMBROIDERY_IMAGE, likes: 214, saves: 98, title: "苏绣喜鹊登梅", views: 842, visibility: "private" },
  { category: "face", categoryLabel: "脸谱", description: "以关羽红色脸谱表现忠勇、正直与传统戏曲审美。", id: "loyal-mask", image: FACE_IMAGE, likes: 512, saves: 267, title: "关羽脸谱 · 忠勇", views: 2153, visibility: "public" },
];

const DEFAULT_KNOWLEDGE_ENTRIES: KnowledgeDraft[] = [
  { category: "face", id: "knowledge-face", summary: "关羽红色脸谱与忠勇文化意象。", title: "关羽脸谱解析" },
  { category: "ceramic", id: "knowledge-ceramic", summary: "清代青花云龙纹的器型、纹样与文化寓意。", title: "清代青花云龙纹" },
];

let personalWorksCache: PersonalWork[] | null = null;
let knowledgeEntriesCache: KnowledgeDraft[] | null = null;

async function loadPersonalWorks() {
  if (!personalWorksCache) {
    personalWorksCache = await readJson(WORKS_STORAGE_KEY, DEFAULT_PERSONAL_WORKS);
  }
  return personalWorksCache;
}

async function persistPersonalWorks(works: PersonalWork[]) {
  personalWorksCache = works;
  await writeJson(WORKS_STORAGE_KEY, works);
}

async function loadKnowledgeEntries() {
  if (!knowledgeEntriesCache) {
    knowledgeEntriesCache = await readJson(KNOWLEDGE_STORAGE_KEY, DEFAULT_KNOWLEDGE_ENTRIES);
  }
  return knowledgeEntriesCache;
}

async function persistKnowledgeEntries(entries: KnowledgeDraft[]) {
  knowledgeEntriesCache = entries;
  await writeJson(KNOWLEDGE_STORAGE_KEY, entries);
}

function createPersonalWork(input: SavePersonalWork): PersonalWork {
  return {
    ...input,
    categoryLabel: CATEGORY_LABELS[input.category],
    id: input.id ?? `work-${Date.now()}`,
    likes: 0,
    saves: 0,
    views: 0,
  };
}

const recognitionHistory: RecognitionHistoryItem[] = [
  { category: "ceramic", categoryLabel: "瓷器", confidence: 92, date: "2024-05-18 16:23", feedback: "correct", id: "record-1", image: VASE_IMAGE, result: "清代 / 景德镇窑 / 青花 / 梅瓶 / 缠枝莲纹", timestamp: 1716020580 },
  { category: "embroidery", categoryLabel: "刺绣", confidence: 88, date: "2024-05-18 11:48", feedback: "partial", id: "record-2", image: EMBROIDERY_IMAGE, result: "苏绣 / 平针绣 / 花鸟 / 团扇构图", timestamp: 1716004080 },
  { category: "face", categoryLabel: "脸谱", confidence: 90, date: "2024-05-17 15:02", feedback: "wrong", id: "record-3", image: FACE_IMAGE, result: "整脸 / 红色 / 关羽", timestamp: 1715929320 },
  { category: "ceramic", categoryLabel: "瓷器", confidence: 84, date: "2024-05-17 09:31", feedback: "none", id: "record-4", image: VASE_IMAGE, result: "明代 / 景德镇窑 / 青花 / 龙纹 / 盘口瓶", timestamp: 1715909460 },
  { category: "embroidery", categoryLabel: "刺绣", confidence: 79, date: "2024-05-16 20:14", feedback: "correct", id: "record-5", image: EMBROIDERY_IMAGE, result: "粤绣 / 锁针绣 / 花卉 / 牡丹", timestamp: 1715861640 },
];

function categoryFromQuery(query: string): HeritageCategory {
  if (/瓷|青花|龙纹|器物/.test(query)) return "ceramic";
  if (/绣|刺绣|云纹|丝线/.test(query)) return "embroidery";
  return "face";
}

function filterWorks(query?: WorkQuery) {
  const normalized = query?.query?.trim().toLowerCase() ?? "";
  const matches = PLAZA_WORKS.filter((work) => {
    const categoryMatches = !query?.category || query.category === "all" || query.category === "popular" || work.category === query.category;
    const favoriteMatches = !query?.favoriteIds || query.favoriteIds.includes(work.id);
    const textMatches = !normalized || `${work.title}${work.author}${work.tags.join("")}`.toLowerCase().includes(normalized);
    return categoryMatches && favoriteMatches && textMatches;
  });
  return query?.category === "popular" ? [...matches].sort((a, b) => b.saves - a.saves) : matches;
}

const demoResult: RecognitionResultView = {
  ...RECOGNITION_DEMO_RESULT,
  category: "ceramic",
  id: "demo-recognition",
  image: VASE_IMAGE,
};
const recognitionResultCache = new Map<string, RecognitionResultView>();

export const mockDataService: HeritageDataService = {
  async deleteWork(id) {
    const works = await loadPersonalWorks();
    await persistPersonalWorks(works.filter((work) => work.id !== id));
  },
  async getKnowledgeEntries() {
    const entries = await loadKnowledgeEntries();
    return entries.map((entry) => ({ ...entry }));
  },
  async getKnowledgeTheme(query) {
    return KNOWLEDGE_THEMES[categoryFromQuery(query)];
  },
  async getMyWorks() {
    const works = await loadPersonalWorks();
    return works.map((work) => ({ ...work }));
  },
  async getRecognitionHistory() {
    return recognitionHistory.map((item) => ({ ...item }));
  },
  async getRecognitionResult(id, category) {
    const resolvedCategory = category && category !== "auto" ? category : "ceramic";
    if (id) {
      const cached = recognitionResultCache.get(id);
      if (cached) return cached;
    }
    return { ...demoResult, category: resolvedCategory, id: id ?? demoResult.id };
  },
  async getWork(id) {
    return PLAZA_WORKS.find((work) => work.id === id) ?? PLAZA_WORKS[0];
  },
  async listWorks(query) {
    return filterWorks(query);
  },
  async recognizeImage(uri, category) {
    const resolvedCategory = category && category !== "auto" ? category : "ceramic";
    const id = `recognition-${Date.now()}`;
    recognitionResultCache.set(id, {
      ...demoResult,
      category: resolvedCategory,
      id,
      image: uri && uri !== "demo" ? { uri } : VASE_IMAGE,
    });
    return id;
  },
  async saveKnowledgeEntry(entry) {
    const next: KnowledgeDraft = { ...entry, id: entry.id ?? `knowledge-${Date.now()}` };
    const entries = await loadKnowledgeEntries();
    const index = entries.findIndex((item) => item.id === next.id);
    const updated = index >= 0
      ? entries.map((item) => (item.id === next.id ? next : item))
      : [next, ...entries];
    await persistKnowledgeEntries(updated);
    return next;
  },
  async saveWork(input) {
    const works = await loadPersonalWorks();
    const existing = input.id ? works.find((work) => work.id === input.id) : undefined;
    const next = existing
      ? { ...existing, ...input, categoryLabel: CATEGORY_LABELS[input.category] }
      : createPersonalWork(input);
    const updated = existing
      ? works.map((work) => (work.id === next.id ? next : work))
      : [next, ...works];
    await persistPersonalWorks(updated);
    return next;
  },
  async setWorkVisibility(id, visibility) {
    const works = await loadPersonalWorks();
    const existing = works.find((work) => work.id === id);
    if (!existing) throw new Error("未找到作品");
    const next = { ...existing, visibility };
    await persistPersonalWorks(works.map((work) => (work.id === id ? next : work)));
    return next;
  },
};
