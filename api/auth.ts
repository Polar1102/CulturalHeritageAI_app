import type {
  AuthSession,
  BackendLoginResponse,
  LoginRequest,
  RegisterRequest,
} from "@/types";

import { request, tokenStorage } from "./client";
import { API_ENDPOINTS } from "./config";
import { fromBackendRole, resolveBackendAssetUrl } from "./adapters";

function toSession(response: BackendLoginResponse, account: string, displayName?: string): AuthSession {
  const backendUser = response.user;
  return {
    tokens: { accessToken: response.token, userId: String(response.userId) },
    user: {
      avatarUrl: resolveBackendAssetUrl(backendUser?.avatar),
      bio: backendUser?.bio ?? "",
      displayName: backendUser?.username || response.username || displayName || account,
      email: backendUser?.email ?? (account.includes("@") ? account : ""),
      id: String(backendUser?.userId ?? response.userId),
      phone: backendUser?.phone ?? (account.includes("@") ? "" : account),
      role: fromBackendRole(backendUser?.role ?? response.role),
    },
  };
}

export const authApi = {
  async login(payload: LoginRequest) {
    const response = await request<BackendLoginResponse>({
      data: { password: payload.password, username: payload.account.trim() },
      method: "POST",
      url: API_ENDPOINTS.auth.login,
    });
    const session = toSession(response, payload.account);
    await tokenStorage.set(session.tokens);
    return session;
  },
  async logout() {
    await tokenStorage.clear();
  },
  async register(payload: RegisterRequest) {
    const response = await request<BackendLoginResponse>({
      data: {
        password: payload.password,
        username: payload.account.trim(),
      },
      method: "POST",
      url: API_ENDPOINTS.auth.register,
    });
    const session = toSession(response, payload.account, payload.displayName);
    await tokenStorage.set(session.tokens);
    return session;
  },
};
