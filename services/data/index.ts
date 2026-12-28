import { API_BASE_URL } from "@/api";

import { apiDataService } from "./api";
import { mockDataService } from "./mock";
import type { HeritageDataService } from "./types";

export type DataSourceMode = "api" | "mock";

const requestedMode = process.env.EXPO_PUBLIC_DATA_SOURCE?.trim().toLowerCase();

export const dataSourceMode: DataSourceMode =
  requestedMode === "api" && API_BASE_URL ? "api" : "mock";

export const heritageData: HeritageDataService =
  dataSourceMode === "api" ? apiDataService : mockDataService;

export * from "./types";
