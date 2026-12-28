import type {
  BackendRecognitionResponse,
  FeedbackValue,
  RecognitionResult,
  RecognitionUpload,
} from "@/types";

import { request, tokenStorage } from "./client";
import { API_ENDPOINTS } from "./config";
import { resolveBackendAssetUrl, toBackendCategory } from "./adapters";
import { uploadApi } from "./upload";
import { parseRecognitionPrediction } from "./recognition-candidates";

function responseToResult(
  response: BackendRecognitionResponse,
  upload: RecognitionUpload,
): RecognitionResult {
  const { category, candidates: [primary, ...alternatives] } = parseRecognitionPrediction(response);

  return {
    alternatives: alternatives.map((item) => ({
      confidence: item.confidence,
      label: item.parts.join(" / "),
    })),
    category,
    confidence: primary.confidence,
    createdAt: new Date().toISOString(),
    id: String(response.taskId),
    imageUrl: resolveBackendAssetUrl(upload.uri),
    primary: primary.parts,
    status: "completed",
    summaries: [],
  };
}

type HistoryRow = {
  task_id: number;
  image_path: string;
  results_json: string;
  user_feedback?: FeedbackValue | null;
  created_at: string;
};

async function history() {
  const tokens = await tokenStorage.get();
  if (!tokens) return [];
  if (!tokens.userId) throw new Error("请退出后重新登录，以读取识读历史。");
  const rows = await request<HistoryRow[]>({
    method: "GET",
    url: `${API_ENDPOINTS.users}/${encodeURIComponent(tokens.userId)}/recognition-history`,
  });
  return rows.flatMap((row) => {
    try {
      const saved = JSON.parse(row.results_json);
      const prediction = Array.isArray(saved) ? { results: saved } : saved;
      const result = responseToResult({ ...prediction, taskId: row.task_id }, { uri: row.image_path });
      return [{ ...result, createdAt: row.created_at, feedback: row.user_feedback ?? "none" as const }];
    } catch {
      // Failed attempts and unsupported classifications have no result to reopen.
      return [];
    }
  });
}

export const recognitionApi = {
  async submitFeedback(id: string, value: FeedbackValue) {
    if (!/^\d+$/.test(id)) throw new Error("缺少有效的识读任务编号");
    await request<{ updated: number }>({
      method: "PUT",
      url: `/recognition-tasks/${id}`,
      data: { user_feedback: value },
    });
  },
  async create(payload: RecognitionUpload) {
    if (!payload.uri || payload.uri === "demo") throw new Error("请先拍照或从相册选择图片。");
    const imageUrl = await uploadApi.image(payload);
    const category = payload.category && payload.category !== "auto"
      ? toBackendCategory(payload.category)
      : undefined;
    const response = await request<BackendRecognitionResponse>({
      method: "POST",
      params: { category, imageUrl },
      timeout: 100_000,
      url: API_ENDPOINTS.recognition.upload,
    });
    return responseToResult(response, { ...payload, uri: imageUrl });
  },
  async get(id: string) {
    const result = (await history()).find((item) => item.id === id);
    if (!result) throw new Error("未找到可查看的识读结果");
    return result;
  },
  history,
};
