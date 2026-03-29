/**
 * 인격 CDN 이미지 URL — 파일명 종류(normal / gacksung / profile 등) 파싱·조합.
 * 경로 규칙: `{CDN}/{캐릭터}/Identity/{인격명}/{5자리코드}_{변종}.webp`
 */

/** 파일명에서 식별 가능한 일러스트 종류 */
export type IdentityImageFilenameKind =
  | "normal"
  | "normal_info"
  | "normal_profile"
  | "gacksung"
  | "gacksung_profile"
  | "unknown";

const FILENAME_RULES: Array<{
  kind: Exclude<IdentityImageFilenameKind, "unknown">;
  re: RegExp;
}> = [
  { kind: "gacksung_profile", re: /^(\d{5})_gacksung_profile\.webp$/i },
  { kind: "normal_profile", re: /^(\d{5})_normal_profile\.webp$/i },
  { kind: "gacksung", re: /^(\d{5})_gacksung\.webp$/i },
  { kind: "gacksung", re: /^(\d{5})_gaksung\.webp$/i },
  { kind: "normal_info", re: /^(\d{5})_normal_info\.webp$/i },
  { kind: "normal", re: /^(\d{5})_normal\.webp$/i },
];

/** URL 끝 파일명만 기준으로 종류·에셋 코드(5자리) 파싱 */
export function parseIdentityImageFilename(url: string): {
  kind: IdentityImageFilenameKind;
  assetCode: string | null;
} {
  const file = url.trimEnd().split("/").pop() ?? "";
  for (const { kind, re } of FILENAME_RULES) {
    const m = file.match(re);
    if (m?.[1]) return { kind, assetCode: m[1] };
  }
  return { kind: "unknown", assetCode: null };
}

/** 임의 인격 이미지 URL에서 5자리 에셋 코드만 추출 */
export function extractIdentityAssetCode(url: string): string | null {
  return parseIdentityImageFilename(url).assetCode;
}

/**
 * API가 붙이는 `_info` 계열 접미사 제거 (III·IV 공통, 각성 쪽 URL에도 `_normal_info` / `_gacksung_info` 등이 섞여 들어옴).
 * 쿼리스트링은 유지.
 */
export function normalizeIdentityImageUrlDropInfoSuffix(url: string): string {
  const u = url.trimEnd();
  if (!u) return u;
  const qIdx = u.indexOf("?");
  const path = qIdx === -1 ? u : u.slice(0, qIdx);
  const query = qIdx === -1 ? "" : u.slice(qIdx);
  const normalized = path
    .replace(/_gacksung_normal_info\.webp$/i, "_gacksung_normal.webp")
    .replace(/_normal_info\.webp$/i, "_normal.webp")
    .replace(/_gacksung_info\.webp$/i, "_gacksung.webp");
  return normalized + query;
}

/** CDN 베이스 (NEXT_PUBLIC_CDN_URL 우선, 없으면 기존 CloudFront 호스트) */
export function getIdentityCdnBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_CDN_URL?.replace(/\/$/, "") ??
    "https://d33wpd0jv6m86d.cloudfront.net"
  );
}

/** 신규 조합 시 사용하는 변종(`_info` 없음 — normal은 `_normal.webp`) */
export type IdentityImageBuildVariant =
  | "normal"
  | "normal_profile"
  | "gacksung"
  | "gacksung_profile";

export function buildIdentityCdnImageUrl(
  sinnerName: string,
  identityName: string,
  assetCode: string,
  variant: IdentityImageBuildVariant
): string {
  const file =
    variant === "normal"
      ? `${assetCode}_normal.webp`
      : variant === "normal_profile"
        ? `${assetCode}_normal_profile.webp`
        : variant === "gacksung"
          ? `${assetCode}_gacksung.webp`
          : `${assetCode}_gacksung_profile.webp`;
  return `${getIdentityCdnBaseUrl()}/${sinnerName}/Identity/${identityName}/${file}`;
}

/**
 * 인격 상세 프로필 크롭(모바일 박스 등): III → `*_normal_profile.webp`, IV → `*_gacksung_profile.webp`
 * API는 보통 `afterProfileImage`만 주므로 파일명 접미사만 교체.
 */
export function resolveIdentityProfileCropUrl(input: {
  synchronizationIsIV: boolean;
  afterProfileImage: string;
}): string {
  const base = normalizeIdentityImageUrlDropInfoSuffix(
    input.afterProfileImage.trimEnd()
  );
  if (input.synchronizationIsIV) {
    return base.replace(/_normal_profile\.webp$/i, "_gacksung_profile.webp");
  }
  return base.replace(/_gacksung_profile\.webp$/i, "_normal_profile.webp");
}

/**
 * 인격 상세 모달용: III → beforeZoom/before, IV → afterZoom/after.
 * 줌이 비면 본편 일러스트. 각성(IV) 쪽 URL에 붙는 `_normal_info` / `_gacksung_info` 등은 정규화.
 */
export function resolveIdentityModalEnlargedImageUrl(input: {
  synchronizationIsIV: boolean;
  beforeZoomImage: string;
  afterZoomImage: string;
  beforeImage: string;
  afterImage: string;
}): string {
  const {
    synchronizationIsIV,
    beforeZoomImage,
    afterZoomImage,
    beforeImage,
    afterImage,
  } = input;
  const zoomRaw = synchronizationIsIV ? afterZoomImage : beforeZoomImage;
  const baseRaw = synchronizationIsIV ? afterImage : beforeImage;
  const zoom = normalizeIdentityImageUrlDropInfoSuffix(zoomRaw.trimEnd());
  const base = normalizeIdentityImageUrlDropInfoSuffix(baseRaw.trimEnd());
  return zoom || base;
}

/**
 * 모바일 모달 전용: `*_normal.webp` / `*_gacksung.webp`(·`gaksung`) → `*_normal_info.webp` / `*_gacksung_info.webp`.
 * 이미 `_info`가 붙은 경로는 그대로 둠. 쿼리스트링 유지.
 */
export function identityImageUrlWithInfoSuffix(url: string): string {
  const u = url.trimEnd();
  if (!u) return u;
  const qIdx = u.indexOf("?");
  const path = qIdx === -1 ? u : u.slice(0, qIdx);
  const query = qIdx === -1 ? "" : u.slice(qIdx);
  if (/_normal_info\.webp$/i.test(path) || /_gacksung_info\.webp$/i.test(path)) {
    return path + query;
  }
  if (/_normal\.webp$/i.test(path)) {
    return path.replace(/_normal\.webp$/i, "_normal_info.webp") + query;
  }
  if (/_gacksung\.webp$/i.test(path)) {
    return path.replace(/_gacksung\.webp$/i, "_gacksung_info.webp") + query;
  }
  if (/_gaksung\.webp$/i.test(path)) {
    return path.replace(/_gaksung\.webp$/i, "_gacksung_info.webp") + query;
  }
  return path + query;
}
