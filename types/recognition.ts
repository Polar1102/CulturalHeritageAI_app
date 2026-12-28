import type { DateTimeString, EntityId, PageParams } from "./api";

export type RecognitionCategory = "auto" | "ceramic" | "embroidery" | "face";
export type HeritageCategory = Exclude<RecognitionCategory, "auto">;
export type RecognitionStatus = "queued" | "processing" | "completed" | "failed";

export type RecognitionUpload = {
  category?: RecognitionCategory;
  fileName?: string;
  mimeType?: string;
  uri: string;
};

export type RecognitionAlternative = {
  confidence: number;
  label: string;
};

export type RecognitionSummary = {
  detail: string;
  title: string;
};

export type RecognitionResult = {
  alternatives: RecognitionAlternative[];
  category: HeritageCategory;
  confidence: number;
  createdAt: DateTimeString;
  id: EntityId;
  imageUrl: string;
  primary: string[];
  status: RecognitionStatus;
  summaries: RecognitionSummary[];
};

export type RecognitionHistoryParams = PageParams & {
  category?: HeritageCategory;
};

export type RecognitionTask = {
  id: EntityId;
  status: RecognitionStatus;
};
