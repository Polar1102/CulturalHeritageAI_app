import type { DateTimeString, EntityId, PageParams } from "./api";
import type { HeritageCategory } from "./recognition";

export type WorkVisibility = "public" | "private";

export type WorkAuthor = {
  avatarUrl?: string;
  displayName: string;
  id: EntityId;
};

export type HeritageWork = {
  author: WorkAuthor;
  category: HeritageCategory;
  createdAt: DateTimeString;
  description: string;
  id: EntityId;
  imageUrl: string;
  likes: number;
  saves: number;
  tags: string[];
  title: string;
  updatedAt: DateTimeString;
  views: number;
  visibility: WorkVisibility;
};

export type WorkListParams = PageParams & {
  category?: HeritageCategory;
  mine?: boolean;
  query?: string;
  sort?: "latest" | "popular";
  visibility?: WorkVisibility;
};

export type SaveWorkRequest = {
  category: HeritageCategory;
  description: string;
  imageUri?: string;
  tags?: string[];
  title: string;
  visibility: WorkVisibility;
};
