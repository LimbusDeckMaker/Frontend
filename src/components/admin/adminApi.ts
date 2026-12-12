import { API_BASE_URL } from "@/api/apiBaseUrl";
import { extractIdentityBaseCodeFromImageUrl } from "@/utils/getSkillImagePath";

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

/** 이미지 URL 파일명 앞 5자리(게임 번호, 예: 11018)를 수감자별 최댓값으로. 정렬은 가운데 두 자리(수감자 번호: 1 SS NN). */
export const latestCodeBySinner = (
  items: { character: string; image: string | null | undefined }[],
): { character: string; code: number }[] => {
  const latest = new Map<string, number>();
  for (const { character, image } of items) {
    const code = Number(extractIdentityBaseCodeFromImageUrl(image ?? ""));
    if (code > (latest.get(character) ?? 0)) latest.set(character, code);
  }
  const sinnerNo = (code: number) => Math.floor(code / 100) % 100;
  return [...latest]
    .map(([character, code]) => ({ character, code }))
    .sort((a, b) => sinnerNo(a.code) - sinnerNo(b.code));
};

export type TierType = "reroll" | "keyword";

export interface TierInput {
  season: string;
  identityId: string;
  grade: string;
}

/** POST /dictionary/tier/identity/{tierType} 본문. grade는 reroll에만 보낸다. */
export const buildTierBody = (tierType: TierType, input: TierInput) => ({
  season: input.season.trim(),
  tierIdentityRequestList: [
    {
      identityId: Number(input.identityId),
      ...(tierType === "reroll" && { grade: input.grade.trim() }),
    },
  ],
});

// 백엔드 경로·필드 이름은 이 파일에서만 정의한다 (변경 시 여기만 수정).
export const ADMIN_API = {
  noticeUrl: `${API_BASE_URL}/board/notice`,
  listUrl: (kind: UploadKind) => `${API_BASE_URL}/dictionary/${kind}`,
  tierUrl: (tierType: TierType) =>
    `${API_BASE_URL}/dictionary/tier/identity/${tierType}`,
  jsonUrl: (kind: UploadKind) => `${API_BASE_URL}/admin/data/${kind}`,
  imagesUrl: (kind: UploadKind) => `${API_BASE_URL}/admin/data/${kind}/images`,
  jsonField: "json",
  sinnerField: "sinner",
  nameEnField: "nameEn",
  imagesField: "images",
} as const;
