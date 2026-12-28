function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export const API_BASE_URL = trimTrailingSlash(
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ?? "",
);

export const API_ASSET_BASE_URL = trimTrailingSlash(
  process.env.EXPO_PUBLIC_API_ASSET_BASE_URL?.trim() || API_BASE_URL.replace(/\/api$/, ""),
);

export const API_TIMEOUT_MS = 15_000;

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
  },
  graph: "/graph",
  knowledge: "/knowledge",
  recognitionFeedback: "/recognition-feedback",
  recognition: {
    history: "/recognition/history",
    upload: "/recognition/upload",
  },
  search: {
    knowledge: "/search/knowledge",
  },
  upload: "/upload",
  users: "/users",
  works: {
    base: "/works",
    public: "/works/public",
  },
} as const;
