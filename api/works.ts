import type {
  HeritageWork,
  SaveWorkRequest,
  WorkListParams,
} from "@/types";

import { request, tokenStorage } from "./client";
import { API_ENDPOINTS } from "./config";
import { fromBackendCategory, resolveBackendAssetUrl, toBackendCategory } from "./adapters";
import { uploadApi } from "./upload";

type PublicWorkDto = {
  work_id: number;
  user_id: number;
  title: string;
  category: string;
  image_path: string;
  description?: string | null;
  created_at: string;
  updated_at?: string;
  view_count?: number;
  like_count?: number;
  favorite_count?: number;
  is_public?: boolean | number;
  favorited_at?: string;
};

function toPublicWork(dto: PublicWorkDto): HeritageWork {
  return {
    author: { displayName: String(dto.user_id), id: String(dto.user_id) },
    category: fromBackendCategory(dto.category),
    createdAt: dto.favorited_at ?? dto.created_at,
    description: dto.description ?? "",
    id: String(dto.work_id),
    imageUrl: resolveBackendAssetUrl(dto.image_path),
    likes: dto.like_count ?? 0,
    saves: dto.favorite_count ?? 0,
    tags: [],
    title: dto.title,
    updatedAt: dto.updated_at ?? dto.created_at,
    views: dto.view_count ?? 0,
    visibility: dto.is_public === false || dto.is_public === 0 ? "private" : "public",
  };
}

async function createWorkPayload(payload: SaveWorkRequest) {
  const imagePath = payload.imageUri
    ? await uploadApi.image({ uri: payload.imageUri })
    : undefined;
  return {
    category: toBackendCategory(payload.category),
    description: payload.description,
    image_path: imagePath,
    is_public: payload.visibility === "public",
    title: payload.title,
  };
}

export const worksApi = {
  async create(payload: SaveWorkRequest) {
    if (!payload.imageUri) throw new Error("请先选择作品图片");
    const result = await request<{ work_id: number }>({
      data: await createWorkPayload(payload),
      method: "POST",
      url: API_ENDPOINTS.works.base,
    });
    return String(result.work_id);
  },
  async get(id: string) {
    const result = await request<PublicWorkDto>({
      method: "GET",
      url: `${API_ENDPOINTS.works.base}/${encodeURIComponent(id)}/detail`,
    });
    return toPublicWork(result);
  },
  async list(params?: WorkListParams) {
    if (!params?.mine) {
      const rows = await request<PublicWorkDto[]>({
        method: "GET",
        params: { sort: params?.sort },
        url: API_ENDPOINTS.works.public,
      });
      const query = params?.query?.trim().toLowerCase();
      const matching = rows.map(toPublicWork).filter((work) =>
        (!params?.category || work.category === params.category) &&
        (!query || `${work.title} ${work.description}`.toLowerCase().includes(query)),
      );
      return {
        items: matching.slice(0, params?.pageSize ?? matching.length),
        page: 1,
        pageSize: params?.pageSize ?? matching.length,
        total: matching.length,
      };
    }
    const result = await request<PublicWorkDto[]>({
      method: "GET",
      url: `${API_ENDPOINTS.works.base}/mine`,
    });
    return { items: result.map(toPublicWork), page: 1, pageSize: result.length, total: result.length };
  },
  remove: (id: string) =>
    request<void>({ method: "DELETE", url: `${API_ENDPOINTS.works.base}/${id}` }),
  async favorites() {
    if (!(await tokenStorage.get())?.accessToken) return [];
    const rows = await request<PublicWorkDto[]>({ method: "GET", url: `${API_ENDPOINTS.works.base}/favorites` });
    return rows.map(toPublicWork);
  },
  async toggleFavorite(id: string) {
    if (!(await tokenStorage.get())?.accessToken) throw new Error("请先登录再收藏");
    const result = await request<{ action: "favorited" | "unfavorited" }>({
      method: "POST", url: `${API_ENDPOINTS.works.base}/${encodeURIComponent(id)}/favorite`,
    });
    return result.action === "favorited";
  },
  setVisibility: (id: string, visibility: SaveWorkRequest["visibility"]) =>
    request({ method: "PUT", url: `${API_ENDPOINTS.works.base}/${encodeURIComponent(id)}`,
      data: { is_public: visibility === "public" } }),
  async update(id: string, payload: SaveWorkRequest) {
    await request({
      data: await createWorkPayload(payload),
      method: "PUT",
      url: `${API_ENDPOINTS.works.base}/${id}`,
    });
  },
};
