import { useCallback, useEffect, useRef, useState } from "react";

export function useDataQuery<T>(load: () => Promise<T>, initialValue: T) {
  const [data, setData] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const requestVersion = useRef(0);

  const reload = useCallback(async () => {
    const version = ++requestVersion.current;
    setLoading(true);
    setError(null);
    try {
      const next = await load();
      if (version === requestVersion.current) setData(next);
    } catch (reason) {
      if (version === requestVersion.current) {
        setError(reason instanceof Error ? reason.message : "数据加载失败");
      }
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    void reload();
    return () => { requestVersion.current += 1; };
  }, [reload]);

  return { data, error, loading, reload, setData };
}
