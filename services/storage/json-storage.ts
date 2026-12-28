import AsyncStorage from "@react-native-async-storage/async-storage";

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const stored = await AsyncStorage.getItem(key);
    if (!stored) return cloneJson(fallback);
    return JSON.parse(stored) as T;
  } catch {
    return cloneJson(fallback);
  }
}

export async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}
