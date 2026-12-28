import type { DateTimeString, EntityId, PageParams } from "./api";
import type { HeritageCategory } from "./recognition";

export type KnowledgeEntryStatus = "draft" | "pending" | "published" | "rejected";

export type KnowledgeEntry = {
  category: HeritageCategory;
  content: string;
  coverUrl?: string;
  createdAt: DateTimeString;
  id: EntityId;
  status: KnowledgeEntryStatus;
  summary: string;
  tags: string[];
  title: string;
  updatedAt: DateTimeString;
};

export type KnowledgeSearchParams = PageParams & {
  category?: HeritageCategory;
  query?: string;
};

export type SaveKnowledgeEntryRequest = Pick<
  KnowledgeEntry,
  "category" | "content" | "summary" | "tags" | "title"
> & {
  coverUrl?: string;
};

export type KnowledgeGraphNode = {
  id: EntityId;
  label: string;
  type: string;
};

export type KnowledgeGraphEdge = {
  id: EntityId;
  source: EntityId;
  target: EntityId;
  type?: string;
};

export type KnowledgeGraph = {
  edges: KnowledgeGraphEdge[];
  nodes: KnowledgeGraphNode[];
};
