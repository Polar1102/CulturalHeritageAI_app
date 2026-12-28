import type {
  KnowledgeEntry,
  KnowledgeGraph,
  KnowledgeSearchParams,
  PageResult,
  SaveKnowledgeEntryRequest,
} from "@/types";

import { request } from "./client";
import { API_ENDPOINTS } from "./config";

export const knowledgeApi = {
  create: (payload: SaveKnowledgeEntryRequest) =>
    request<KnowledgeEntry>({ data: payload, method: "POST", url: API_ENDPOINTS.knowledge }),
  get: (id: string) =>
    request<KnowledgeEntry>({ method: "GET", url: `${API_ENDPOINTS.knowledge}/${id}` }),
  graph: (id: string) =>
    request<KnowledgeGraph>({ method: "GET", url: `${API_ENDPOINTS.knowledge}/${id}/graph` }),
  list: (params?: KnowledgeSearchParams) =>
    request<PageResult<KnowledgeEntry>>({ method: "GET", params, url: API_ENDPOINTS.knowledge }),
  remove: (id: string) =>
    request<void>({ method: "DELETE", url: `${API_ENDPOINTS.knowledge}/${id}` }),
  update: (id: string, payload: Partial<SaveKnowledgeEntryRequest>) =>
    request<KnowledgeEntry>({ data: payload, method: "PATCH", url: `${API_ENDPOINTS.knowledge}/${id}` }),
};
