import { API_BASE_URL } from "@/api/apiBaseUrl";

export type UploadKind = "identity" | "ego";

export interface FolderResult {
  created: number;
  existing: number;
  failed: string[];
}

/** JSON 업로드 성공 응답(200). folders는 구버전 서버에서 없을 수 있다. */
export interface UploadResponse {
  date: string;
  key: string;
  uploaded: boolean;
  loaded: boolean;
  count: number;
  folders?: FolderResult;
}

export const formatFolderSummary = (folders: FolderResult): string =>
  `이미지 폴더 생성 ${folders.created}개, 기존 ${folders.existing}개`;

// 백엔드 경로·필드 이름은 이 파일에서만 정의한다 (변경 시 여기만 수정).
export const ADMIN_API = {
  jsonUrl: (kind: UploadKind) => `${API_BASE_URL}/admin/data/${kind}`,
  imagesUrl: (kind: UploadKind) => `${API_BASE_URL}/admin/data/${kind}/images`,
  jsonField: "json",
  sinnerField: "sinner",
  nameEnField: "nameEn",
  imagesField: "images",
} as const;
