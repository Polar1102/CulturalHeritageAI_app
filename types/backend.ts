export type BackendCategory = "porcelain" | "embroidery" | "facepaint";

export type BackendRole = "admin" | "expert" | "designer" | "researcher" | "visitor";

export type BackendUserDto = {
  avatar?: string | null;
  bio?: string | null;
  email?: string | null;
  phone?: string | null;
  role: BackendRole;
  userId: number | string;
  username: string;
};

export type BackendLoginResponse = {
  role: BackendRole;
  token: string;
  user?: BackendUserDto;
  userId: number | string;
  username?: string;
};

export type BackendRecognitionCandidate = {
  confidence: number;
  path: string;
};

export type BackendRecognitionResponse = {
  category?: string;
  results: BackendRecognitionCandidate[];
  scoreType?: "uncalibrated_estimate" | "";
  status?: "success" | "no_match" | "degraded";
  taskId: number | string;
};

export type BackendWorkDto = {
  category: BackendCategory;
  createdAt?: string;
  description?: string | null;
  imagePath: string;
  isPublic: boolean;
  likeCount?: number;
  title: string;
  updatedAt?: string;
  userId: number | string;
  username?: string;
  viewCount?: number;
  workId: number | string;
};

export type BackendUploadResponse = {
  url: string;
};
