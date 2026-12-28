import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosError, type AxiosRequestConfig } from "axios";

import type { ApiErrorBody, AuthTokens } from "@/types";

import { API_BASE_URL, API_TIMEOUT_MS } from "./config";

const TOKEN_STORAGE_KEY = "@heritage-insight/api-tokens";
const unauthorizedListeners = new Set<() => void>();

export class ApiClientError extends Error {
  code?: string;
  details?: unknown;
  status?: number;

  constructor(message: string, options?: { code?: string; details?: unknown; status?: number }) {
    super(message);
    this.name = "ApiClientError";
    this.code = options?.code;
    this.details = options?.details;
    this.status = options?.status;
  }
}

export const tokenStorage = {
  async clear() {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
  },
  async get(): Promise<AuthTokens | null> {
    const stored = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    if (!stored) return null;
    try {
      return JSON.parse(stored) as AuthTokens;
    } catch {
      await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
      return null;
    }
  },
  async set(tokens: AuthTokens) {
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
  },
};

export function subscribeToUnauthorized(listener: () => void) {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

const http = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: API_TIMEOUT_MS,
});

http.interceptors.request.use(async (config) => {
  if (!API_BASE_URL) {
    throw new ApiClientError(
      "尚未配置后端地址，请设置 EXPO_PUBLIC_API_BASE_URL。",
      { code: "API_NOT_CONFIGURED" },
    );
  }

  const tokens = await tokenStorage.get();
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    if (error instanceof ApiClientError) return Promise.reject(error);
    const body = error.response?.data;
    if (error.response?.status === 401) {
      await tokenStorage.clear();
      unauthorizedListeners.forEach((listener) => listener());
    }
    return Promise.reject(
      new ApiClientError(body?.message || body?.error || error.message || "网络请求失败", {
        code: body?.code,
        details: body?.details,
        status: error.response?.status,
      }),
    );
  },
);

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await http.request<T>(config);
  return response.data;
}
