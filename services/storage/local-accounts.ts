import type { UserRole } from "@/types";
import * as Crypto from "expo-crypto";

import { readJson, writeJson } from "./json-storage";

const ACCOUNTS_STORAGE_KEY = "@heritage-insight/local-accounts/v1";

export type LocalAccountProfile = {
  account: string;
  bio: string;
  displayName: string;
  email: string;
  phone: string;
  role: UserRole;
};

type LocalAccount = LocalAccountProfile & {
  passwordHash: string;
};

function normalizeAccount(account: string) {
  return account.trim().toLowerCase();
}

// This prevents storing a plain-text password in the local prototype. A production
// account system must still move password hashing and authentication to the server.
async function hashPassword(account: string, password: string) {
  const value = `${normalizeAccount(account)}:${password}:heritage-insight-local-v1`;
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value);
  return `sha256:${digest}`;
}

async function loadAccounts() {
  return readJson<LocalAccount[]>(ACCOUNTS_STORAGE_KEY, []);
}

function toProfile(account: LocalAccount): LocalAccountProfile {
  return {
    account: account.account,
    bio: account.bio,
    displayName: account.displayName,
    email: account.email,
    phone: account.phone,
    role: account.role,
  };
}

export async function createLocalAccount(input: {
  account: string;
  displayName: string;
  password: string;
  role: UserRole;
}) {
  const account = normalizeAccount(input.account);
  const accounts = await loadAccounts();
  if (accounts.some((item) => item.account === account)) {
    throw new Error("该手机号或邮箱已经注册");
  }

  const next: LocalAccount = {
    account,
    bio: "以传统之美，探索文化遗产的当代意义。",
    displayName: input.displayName.trim(),
    email: account.includes("@") ? account : "",
    passwordHash: await hashPassword(account, input.password),
    phone: account.includes("@") ? "" : account,
    role: input.role,
  };
  await writeJson(ACCOUNTS_STORAGE_KEY, [...accounts, next]);
  return toProfile(next);
}

export async function authenticateLocalAccount(accountInput: string, password: string) {
  const account = normalizeAccount(accountInput);
  const accounts = await loadAccounts();
  const match = accounts.find((item) => item.account === account);
  if (!match || match.passwordHash !== (await hashPassword(account, password))) {
    throw new Error("账号或密码不正确");
  }
  return toProfile(match);
}

export async function updateLocalAccount(
  accountInput: string,
  updates: Partial<Omit<LocalAccountProfile, "account">>,
) {
  const account = normalizeAccount(accountInput);
  const accounts = await loadAccounts();
  const index = accounts.findIndex((item) => item.account === account);
  if (index < 0) return;
  const updated = accounts.map((item, itemIndex) =>
    itemIndex === index ? { ...item, ...updates, account } : item,
  );
  await writeJson(ACCOUNTS_STORAGE_KEY, updated);
}
