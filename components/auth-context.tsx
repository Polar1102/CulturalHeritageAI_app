import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type UserRole = "visitor" | "designer" | "expert";

type StoredAuth = {
  displayName: string;
  isAuthenticated: boolean;
  role: UserRole;
};

type AuthContextValue = StoredAuth & {
  isExpert: boolean;
  isReady: boolean;
  register: (profile: { displayName: string; role: UserRole }) => Promise<void>;
  signIn: (account: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const STORAGE_KEY = "@heritage-insight/auth";
const DEFAULT_AUTH: StoredAuth = {
  displayName: "文化访客",
  isAuthenticated: false,
  role: "visitor",
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth>(DEFAULT_AUTH);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!mounted || !stored) return;
        const parsed = JSON.parse(stored) as StoredAuth;
        if (parsed.role && typeof parsed.isAuthenticated === "boolean") {
          setAuth(parsed);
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

  const persist = async (next: StoredAuth) => {
    setAuth(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      ...auth,
      isExpert: auth.isAuthenticated && auth.role === "expert",
      isReady,
      register: async ({ displayName, role }) => {
        await persist({
          displayName: displayName.trim() || "文化访客",
          isAuthenticated: true,
          role,
        });
      },
      signIn: async (account) => {
        await persist({
          ...auth,
          displayName: auth.displayName || account.trim() || "文化访客",
          isAuthenticated: true,
        });
      },
      signOut: async () => {
        await persist(DEFAULT_AUTH);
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
