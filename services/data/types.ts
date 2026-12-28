import type { ImageSourcePropType } from "react-native";

import type {
  FeedbackValue,
  HeritageCategory,
  RecognitionCategory,
  RecognitionResult,
  WorkVisibility,
} from "@/types";

export type DisplayWork = {
  visibility?: WorkVisibility;
  author: string;
  avatar: ImageSourcePropType;
  category: HeritageCategory;
  categoryLabel: string;
  date: string;
  description: string;
  id: string;
  image: ImageSourcePropType;
  level: string;
  path: string[];
  saves: number;
  tags: string[];
  title: string;
};

export type PersonalWork = {
  category: HeritageCategory;
  categoryLabel: string;
  description: string;
  id: string;
  image: ImageSourcePropType;
  likes: number;
  saves: number;
  title: string;
  views: number;
  visibility: WorkVisibility;
};

export type SavePersonalWork = Pick<
  PersonalWork,
  "category" | "description" | "image" | "title" | "visibility"
> & {
  id?: string;
  replacementImageUri?: string;
};

export type RecognitionHistoryItem = {
  category: HeritageCategory;
  categoryLabel: string;
  confidence: number;
  date: string;
  feedback: FeedbackValue | "none";
  id: string;
  image: ImageSourcePropType;
  result: string;
  timestamp: number;
};

export type RecognitionResultView = Pick<
  RecognitionResult,
  "alternatives" | "confidence" | "primary" | "summaries"
> & {
  category: HeritageCategory;
  id: string;
  image: ImageSourcePropType;
};

export type KnowledgeResultCard = {
  id?: string;
  conceptText?: string;
  description: string;
  image?: ImageSourcePropType;
  label: string;
  title: string;
  tone: "gold" | "green" | "red";
};

export type KnowledgeTheme = {
  background: ImageSourcePropType;
  cards: KnowledgeResultCard[];
  graph?: [string, string, string, string, string];
  summary: string;
};

export type KnowledgeDraft = {
  category: HeritageCategory;
  id: string;
  summary: string;
  title: string;
};

export type WorkQuery = {
  category?: HeritageCategory | "all" | "popular";
  favoriteIds?: string[];
  query?: string;
};

export interface HeritageDataService {
  deleteWork(id: string): Promise<void>;
  getKnowledgeEntries(): Promise<KnowledgeDraft[]>;
  getKnowledgeTheme(query: string): Promise<KnowledgeTheme>;
  getMyWorks(): Promise<PersonalWork[]>;
  getRecognitionHistory(): Promise<RecognitionHistoryItem[]>;
  getRecognitionResult(id?: string, category?: RecognitionCategory): Promise<RecognitionResultView>;
  getWork(id?: string): Promise<DisplayWork>;
  listWorks(query?: WorkQuery): Promise<DisplayWork[]>;
  recognizeImage(uri: string, category?: RecognitionCategory): Promise<string>;
  saveKnowledgeEntry(entry: Omit<KnowledgeDraft, "id"> & { id?: string }): Promise<KnowledgeDraft>;
  saveWork(work: SavePersonalWork): Promise<PersonalWork>;
  setWorkVisibility(id: string, visibility: WorkVisibility): Promise<PersonalWork>;
}
