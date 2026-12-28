import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";

import type { UserRole } from "@/types";
import { authApi, subscribeToUnauthorized, tokenStorage } from "@/api";
import { dataSourceMode } from "@/services/data";
import {
  authenticateLocalAccount,
  createLocalAccount,
  updateLocalAccount,
} from "@/services/storage/local-accounts";

export type { UserRole } from "@/types";

type StoredAuth = {
  account: string;
  bio: string;
  displayName: string;
  email: string;
  isAuthenticated: boolean;
  phone: string;
  remembered: boolean;
  role: UserRole;
};

type EditableProfile = Pick<StoredAuth, "bio" | "displayName" | "email" | "phone">;

type AuthContextValue = StoredAuth & {
  isExpert: boolean;
  isReady: boolean;
  register: (profile: { account: string; displayName: string; password: string; role: UserRole }) => Promise<void>;
  signIn: (account: string, password: string, remembered: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (profile: Partial<EditableProfile>) => Promise<void>;
  updateRole: (role: UserRole) => Promise<void>;
};

const STORAGE_KEY = "@heritage-insight/auth";

const DEFAULT_AUTH: StoredAuth = {
  account: "",
  bio: "以传统之美，探索文化遗产的当代意义。",
  displayName: "文化访客",
  email: "",
  isAuthenticated: false,
  phone: "",
  remembered: false,
  role: "visitor",
};

const AuthContext = createContext<AuthContextValue | null>(null);

function remoteProfileToAuth(
  user: Awaited<ReturnType<typeof authApi.login>>["user"],
  account: string,
  remembered: boolean,
): StoredAuth {
  return {
    account: account.trim(),
    bio: user.bio || DEFAULT_AUTH.bio,
    displayName: user.displayName || account.trim(),
    email: user.email ?? "",
    isAuthenticated: true,
    phone: user.phone ?? "",
    remembered,
    role: user.role,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth>(DEFAULT_AUTH);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    Promise.all([AsyncStorage.getItem(STORAGE_KEY), tokenStorage.get()])
      .then(async ([stored, tokens]) => {
        if (!mounted) return;
        if (!stored) {
          if (dataSourceMode === "api" && tokens) await tokenStorage.clear();
          return;
        }
        if (dataSourceMode === "api" && !tokens?.accessToken) return;
        const parsed = JSON.parse(stored) as Partial<StoredAuth>;
        if (parsed.role && typeof parsed.isAuthenticated === "boolean") {
          setAuth({ ...DEFAULT_AUTH, ...parsed });
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setIsReady(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(
    () => subscribeToUnauthorized(() => {
      setAuth(DEFAULT_AUTH);
      AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
    }),
    [],
  );

  const persist = async (next: StoredAuth) => {
    setAuth(next);
    if (next.remembered) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      ...auth,
      isExpert: auth.isAuthenticated && auth.role === "expert",
      isReady,
      register: async ({ account, displayName, password, role }) => {
        if (dataSourceMode === "api") {
          const session = await authApi.register({ account, displayName, password, role });
          await persist(remoteProfileToAuth(session.user, account, true));
          return;
        }
        const profile = await createLocalAccount({ account, displayName, password, role });
        await persist({
          ...auth,
          ...profile,
          isAuthenticated: true,
          remembered: true,
        });
      },
      signIn: async (account, password, remembered) => {
        if (dataSourceMode === "api") {
          const session = await authApi.login({ account, password });
          await persist(remoteProfileToAuth(session.user, account, remembered));
          return;
        }
        const profile = await authenticateLocalAccount(account, password);
        await persist({
          ...auth,
          ...profile,
          isAuthenticated: true,
          remembered,
        });
      },
      signOut: async () => {
        setAuth(DEFAULT_AUTH);
        if (dataSourceMode === "api") await authApi.logout();
        await AsyncStorage.removeItem(STORAGE_KEY);
      },
      updateProfile: async (profile) => {
        const next = {
          ...auth,
          ...profile,
          bio: profile.bio ?? auth.bio,
          displayName: profile.displayName?.trim() || auth.displayName || "文遗知深",
          email: profile.email ?? auth.email,
          phone: profile.phone ?? auth.phone,
        };
        if (auth.account) {
          await updateLocalAccount(auth.account, {
            bio: next.bio,
            displayName: next.displayName,
            email: next.email,
            phone: next.phone,
          });
        }
        await persist(next);
      },
      updateRole: async (role) => {
        if (dataSourceMode === "api") {
          throw new Error("正式接口模式下，身份变更必须由后端审核");
        }
        const next = {
          ...auth,
          isAuthenticated: true,
          role,
        };
        if (auth.account) await updateLocalAccount(auth.account, { role });
        await persist(next);
      },
    }),
    [auth, isReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
