import type { HeritageCategory } from "@/types";

export function parseRecognitionCandidates(raw: unknown) {
  if (Array.isArray(raw) && raw.some((item) =>
    typeof item?.path === "string" && /^AI\s*服务不可用/i.test(item.path.trim()))) {
    throw new Error("照片已上传，但识读模型暂不可用，请稍后重试。");
  }
  if (!Array.isArray(raw) || !raw.length) throw new Error("模型未返回识读结果，请换一张清晰的照片。");

  const candidates = raw.flatMap((item) => {
    if (typeof item?.path !== "string" || typeof item.confidence !== "number" ||
        !Number.isFinite(item.confidence) || item.confidence < 0 || item.confidence > 100) return [];
    const parts = item.path.split(/[\\/]/).map((part: string) => part.trim()).filter(Boolean);
    if (!parts.length) return [];
    const confidence = Math.round(item.confidence <= 1 ? item.confidence * 100 : item.confidence);
    return [{ confidence, parts }];
  });
  if (!candidates.length) throw new Error("模型返回的识读数据格式不正确。");
  return candidates.slice(0, 3);
}

export function inferRecognitionCategory(label: string): HeritageCategory {
  switch (label.toLowerCase()) {
    case "瓷器":
    case "porcelain":
    case "ceramic": return "ceramic";
    case "刺绣":
    case "embroidery": return "embroidery";
    case "脸谱":
    case "facepaint":
    case "face": return "face";
    default: throw new Error(`模型返回了暂不支持的品类：${label}`);
  }
}

export function parseRecognitionPrediction(response: {
  category?: string;
  status?: string;
  results: unknown;
}) {
  if (response.status === "degraded") {
    throw new Error("照片已上传，但识读服务暂不可用，请稍后重试。");
  }
  if (response.status === "no_match" || response.category === "未知") {
    throw new Error("未识读到符合品类的结果。请换一张清晰的照片，或返回确认页改用自动识读。");
  }
  const candidates = parseRecognitionCandidates(response.results);
  const category = inferRecognitionCategory(response.category || candidates[0].parts[0]);
  return {
    category,
    candidates: response.category
      ? candidates
      : candidates.map((item) => ({
          ...item,
          parts: item.parts.length > 1 ? item.parts.slice(1) : item.parts,
        })),
  };
}
