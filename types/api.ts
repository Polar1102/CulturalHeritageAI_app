export type EntityId = string;

export type DateTimeString = string;

export type PageParams = {
  page?: number;
  pageSize?: number;
};

export type PageResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type ApiErrorBody = {
  code?: string;
  details?: unknown;
  error?: string;
  message?: string;
  status?: number;
};
