import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type FeedbackValue = "correct" | "partial" | "wrong";
export type FeedbackCategory = "ceramic" | "embroidery" | "face";

export type FeedbackRecord = {
  category: FeedbackCategory;
  confidence: number;
  feedback: FeedbackValue;
  id: string;
  result: string;
  status: "pending" | "processed";
  submittedAt: string;
  submittedTimestamp: number;
};

type FeedbackContextValue = {
  records: FeedbackRecord[];
  submitFeedback: (record: Omit<FeedbackRecord, "status">) => void;
};

const STORAGE_KEY = "@heritage-insight/recognition-feedback";
const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<FeedbackRecord[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!stored) return;
        const parsed = JSON.parse(stored) as FeedbackRecord[];
        if (Array.isArray(parsed)) setRecords(parsed);
      })
      .catch(() => setRecords([]));
  }, []);

  const submitFeedback = useCallback((record: Omit<FeedbackRecord, "status">) => {
    setRecords((current) => {
      const nextRecord: FeedbackRecord = { ...record, status: "pending" };
      const existingIndex = current.findIndex((item) => item.id === record.id);
      const next =
        existingIndex >= 0
          ? current.map((item, index) => (index === existingIndex ? nextRecord : item))
          : [nextRecord, ...current];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ records, submitFeedback }), [records, submitFeedback]);
  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

export function useFeedbackHistory() {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error("useFeedbackHistory must be used within FeedbackProvider");
  return context;
}
