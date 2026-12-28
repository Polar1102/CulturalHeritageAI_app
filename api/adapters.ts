import { API_ASSET_BASE_URL } from "./config";

export {
  fromBackendCategory,
  fromBackendRole,
  toBackendCategory,
  toBackendRole,
} from "./category-mapping";

export function resolveBackendAssetUrl(path?: string | null): string {
  if (!path) return "";
  if (/^(data:|https?:|file:|blob:)/i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return API_ASSET_BASE_URL ? `${API_ASSET_BASE_URL}${normalizedPath}` : normalizedPath;
}
