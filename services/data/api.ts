import { API_ASSET_BASE_URL, API_ENDPOINTS, knowledgeApi, recognitionApi, request, tokenStorage, worksApi } from "@/api";
import type { HeritageWork, KnowledgeEntry, RecognitionResult } from "@/types";

import type {
  DisplayWork,
  HeritageDataService,
  KnowledgeDraft,
  KnowledgeTheme,
  PersonalWork,
  RecognitionHistoryItem,
  RecognitionResultView,
  SavePersonalWork,
  WorkQuery,
} from "./types";

const FALLBACK_IMAGE = require("@/assets/images/recognition-demo-vase.png");
const FALLBACK_AVATAR = require("@/assets/images/avatar-artist.png");

const categoryLabels = { ceramic: "瓷器", embroidery: "刺绣", face: "脸谱" } as const;
const recognitionResultCache = new Map<string, RecognitionResultView>();

function imageSource(url?: string) {
  return url ? { uri: url } : FALLBACK_IMAGE;
}

async function workImage(work: HeritageWork) {
  if (work.visibility === "private" && API_ASSET_BASE_URL &&
      work.imageUrl.startsWith(`${API_ASSET_BASE_URL}/uploads/`)) {
    const tokens = await tokenStorage.get();
    if (tokens?.accessToken) {
      return { uri: work.imageUrl, headers: { Authorization: `Bearer ${tokens.accessToken}` } };
    }
  }
  return imageSource(work.imageUrl);
}

async function toDisplayWork(work: HeritageWork): Promise<DisplayWork> {
  return {
    author: work.author.displayName,
    avatar: work.author.avatarUrl ? { uri: work.author.avatarUrl } : FALLBACK_AVATAR,
    category: work.category,
    categoryLabel: categoryLabels[work.category],
    date: work.createdAt,
    description: work.description,
    id: work.id,
    image: await workImage(work),
    level: "",
    path: work.tags,
    saves: work.saves,
    tags: work.tags,
    title: work.title,
    visibility: work.visibility,
  };
}

async function toPersonalWork(work: HeritageWork): Promise<PersonalWork> {
  return {
    category: work.category,
    categoryLabel: categoryLabels[work.category],
    description: work.description,
    id: work.id,
    image: await workImage(work),
    likes: work.likes,
    saves: work.saves,
    title: work.title,
    views: work.views,
    visibility: work.visibility,
  };
}

function toRecognitionView(result: RecognitionResult): RecognitionResultView {
  return {
    alternatives: result.alternatives,
    category: result.category,
    confidence: result.confidence,
    id: result.id,
    image: imageSource(result.imageUrl),
    primary: result.primary,
    summaries: result.summaries,
  };
}

function toKnowledgeDraft(entry: KnowledgeEntry): KnowledgeDraft {
  return { category: entry.category, id: entry.id, summary: entry.summary, title: entry.title };
}

function workParams(query?: WorkQuery) {
  const category = query?.category;
  return {
    category: category && category !== "all" && category !== "popular" ? category : undefined,
    query: query?.query,
    sort: query?.category === "popular" ? ("popular" as const) : undefined,
  };
}

export const apiDataService: HeritageDataService = {
  deleteWork: worksApi.remove,
  async getKnowledgeEntries() {
    const result = await knowledgeApi.list();
    return result.items.map(toKnowledgeDraft);
  },
  async getKnowledgeTheme(query) {
    const items = await request<{ entityType: string; entityId: number | string; name: string; description?: string; culturalMeaning?: string }[]>({
      method: "GET", url: API_ENDPOINTS.search.knowledge, params: { q: query, limit: 6 },
    });
    return {
      background: FALLBACK_IMAGE,
      cards: items.map((item) => ({
        id: `${item.entityType}:${item.entityId}`,
        description: [item.description, item.culturalMeaning].filter(Boolean).join("\n"),
        conceptText: "文",
        label: "相关条目",
        title: item.name,
        tone: "gold",
      })),
      summary: "",
    };
  },
  async getMyWorks() {
    const result = await worksApi.list({ mine: true });
    return Promise.all(result.items.map(toPersonalWork));
  },
  async getRecognitionHistory() {
    const result = await recognitionApi.history();
    return result.map<RecognitionHistoryItem>((item) => ({
      category: item.category,
      categoryLabel: categoryLabels[item.category],
      confidence: item.confidence,
      date: item.createdAt,
      feedback: item.feedback,
      id: item.id,
      image: imageSource(item.imageUrl),
      result: item.primary.join(" / "),
      timestamp: Date.parse(item.createdAt),
    }));
  },
  async getRecognitionResult(id) {
    if (!id) throw new Error("缺少识读任务编号");
    const cached = recognitionResultCache.get(id);
    if (cached) return cached;
    return toRecognitionView(await recognitionApi.get(id));
  },
  async getWork(id) {
    if (id) return toDisplayWork(await worksApi.get(id));
    const result = await worksApi.list({ pageSize: 1 });
    if (!result.items[0]) throw new Error("没有可显示的作品");
    return toDisplayWork(result.items[0]);
  },
  async listWorks(query) {
    if (query?.favoriteIds) {
      const term = query.query?.trim().toLowerCase() ?? "";
      const works = await worksApi.favorites();
      return Promise.all(works.filter((work) => work.title.toLowerCase().includes(term)).map(toDisplayWork));
    }
    const result = await worksApi.list(workParams(query));
    return Promise.all(result.items.map(toDisplayWork));
  },
  async recognizeImage(uri, category) {
    const result = await recognitionApi.create({ category, uri });
    const view = toRecognitionView(result);
    recognitionResultCache.set(view.id, view);
    return view.id;
  },
  async saveKnowledgeEntry(entry) {
    const payload = { category: entry.category, content: entry.summary, summary: entry.summary, tags: [], title: entry.title };
    const saved = entry.id ? await knowledgeApi.update(entry.id, payload) : await knowledgeApi.create(payload);
    return toKnowledgeDraft(saved);
  },
  async saveWork(input) {
    const payload = {
      category: input.category,
      description: input.description,
      imageUri: input.replacementImageUri,
      title: input.title,
      visibility: input.visibility,
    };
    const id = input.id ?? await worksApi.create(payload);
    if (input.id) await worksApi.update(id, payload);
    return toPersonalWork(await worksApi.get(id));
  },
  async setWorkVisibility(id, visibility) {
    await worksApi.setVisibility(id, visibility);
    return toPersonalWork(await worksApi.get(id));
  },
};
