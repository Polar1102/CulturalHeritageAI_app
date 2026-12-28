import type { DateTimeString, EntityId } from "./api";

export type UserRole = "visitor" | "designer" | "expert";

export type UserProfile = {
  avatarUrl?: string;
  bio: string;
  createdAt?: DateTimeString;
  displayName: string;
  email?: string;
  id: EntityId;
  phone?: string;
  role: UserRole;
};

export type AuthTokens = {
  accessToken: string;
  userId?: EntityId;
  expiresAt?: DateTimeString;
  refreshToken?: string;
};

export type AuthSession = {
  tokens: AuthTokens;
  user: UserProfile;
};

export type LoginRequest = {
  account: string;
  password: string;
};

export type RegisterRequest = LoginRequest & {
  displayName: string;
  role: UserRole;
};

export type UpdateProfileRequest = Partial<
  Pick<UserProfile, "avatarUrl" | "bio" | "displayName" | "email" | "phone">
>;
