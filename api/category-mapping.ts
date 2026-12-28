import type {
  BackendCategory,
  BackendRole,
  HeritageCategory,
  UserRole,
} from "@/types";

const TO_BACKEND_CATEGORY: Record<HeritageCategory, BackendCategory> = {
  ceramic: "porcelain",
  embroidery: "embroidery",
  face: "facepaint",
};

const FROM_BACKEND_CATEGORY: Record<BackendCategory, HeritageCategory> = {
  embroidery: "embroidery",
  facepaint: "face",
  porcelain: "ceramic",
};

export function toBackendCategory(category: HeritageCategory): BackendCategory {
  return TO_BACKEND_CATEGORY[category];
}

export function fromBackendCategory(category: string): HeritageCategory {
  if (category in FROM_BACKEND_CATEGORY) {
    return FROM_BACKEND_CATEGORY[category as BackendCategory];
  }
  throw new Error(`后端返回了不支持的品类：${category}`);
}

export function toBackendRole(role: UserRole): BackendRole {
  return role;
}

export function fromBackendRole(role: BackendRole): UserRole {
  if (role === "admin" || role === "expert") return "expert";
  if (role === "designer" || role === "researcher") return "designer";
  return "visitor";
}
