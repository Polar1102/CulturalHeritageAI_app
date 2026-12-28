import type {
  FeedbackListParams,
  PageResult,
  RecognitionFeedback,
  SubmitFeedbackRequest,
} from "@/types";

import { request } from "./client";
import { API_ENDPOINTS } from "./config";

export const feedbackApi = {
  list: (params?: FeedbackListParams) =>
    request<PageResult<RecognitionFeedback>>({ method: "GET", params, url: API_ENDPOINTS.recognitionFeedback }),
  submit: (payload: SubmitFeedbackRequest) =>
    request<RecognitionFeedback>({ data: payload, method: "POST", url: API_ENDPOINTS.recognitionFeedback }),
};
