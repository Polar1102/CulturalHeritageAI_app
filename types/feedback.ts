import type { DateTimeString, EntityId, PageParams } from "./api";
import type { HeritageCategory } from "./recognition";

export type FeedbackValue = "correct" | "partial" | "wrong";
export type FeedbackStatus = "pending" | "processed";

export type RecognitionFeedback = {
  category: HeritageCategory;
  confidence: number;
  feedback: FeedbackValue;
  id: EntityId;
  recognitionId: EntityId;
  result: string;
  status: FeedbackStatus;
  submittedAt: DateTimeString;
};

export type SubmitFeedbackRequest = Pick<
  RecognitionFeedback,
  "category" | "confidence" | "feedback" | "recognitionId" | "result"
>;

export type FeedbackListParams = PageParams & {
  category?: HeritageCategory;
  feedback?: FeedbackValue;
  status?: FeedbackStatus;
};
