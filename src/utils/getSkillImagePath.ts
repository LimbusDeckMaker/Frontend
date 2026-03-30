/**
 * 인격 일러스트 URL(예: `.../10313_normal.webp`)에서 파일명 앞자리 숫자만 추출 → `10313`
 * 마지막 `/` 오른쪽 → `.` 앞까지 → `_`로 나눈 맨 왼쪽 토큰.
 */
export function extractIdentityBaseCodeFromImageUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const noQuery = trimmed.split("?")[0];
  const seg = noQuery.split("/").pop() ?? "";
  const beforeDot = seg.split(".")[0];
  if (!beforeDot) return null;
  const base = beforeDot.split("_")[0];
  if (!/^\d+$/.test(base)) return null;
  return base;
}

/** `Don_Quixote` → `Don Quixote`, `Heishou_Pack_-_Wei_Branch` → `Heishou Pack - Wei Branch` */
function underscoreSegmentsToFolderName(seg: string): string {
  return seg.replace(/_-_/g, " - ").replace(/_/g, " ");
}

function pathnameParts(url: string): string[] {
  const noQuery = url.split("?")[0];
  if (/^https?:\/\//i.test(noQuery)) {
    try {
      return new URL(noQuery).pathname.split("/").filter(Boolean);
    } catch {
      return [];
    }
  }
  return noQuery.split("/").filter(Boolean);
}

/**
 * CDN 경로 `.../Don_Quixote/Identities/Heishou_Pack_-_Wei_Branch/10313_normal.webp` 등에서
 * 로컬 `public/assets/drive/sinners/{캐릭터}/{인격}/` 용 폴더명 추출.
 * `Identities` 세그먼트가 없으면 파일 직전 두 디렉터리를 사용.
 */
export function parseSinnerIdentityFoldersFromImageUrl(
  url: string
): { sinner: string; identity: string } | null {
  const parts = pathnameParts(url);
  if (parts.length < 3) return null;
  const fileSeg = parts[parts.length - 1];
  if (!/\.(webp|png|jpe?g)$/i.test(fileSeg)) return null;

  const identIdx = parts.findIndex((p) => p.toLowerCase() === "identities");
  if (identIdx >= 1 && identIdx + 1 < parts.length - 1) {
    return {
      sinner: underscoreSegmentsToFolderName(parts[identIdx - 1]),
      identity: underscoreSegmentsToFolderName(parts[identIdx + 1]),
    };
  }
  if (parts.length >= 3) {
    return {
      sinner: underscoreSegmentsToFolderName(parts[parts.length - 3]),
      identity: underscoreSegmentsToFolderName(parts[parts.length - 2]),
    };
  }
  return null;
}

/**
 * `10313` + 스킬 순서(01~04) → 파일명 후보 목록 (앞에서부터 시도).
 * 수비(4) + 4동기화: `1031304_4.png` → 없으면 `1031304.png`.
 */
function getSkillImageFileNameCandidates(
  base: string,
  skillSeq: number,
  synchronization: number
): string[] {
  const suffix = String(skillSeq).padStart(2, "0");
  const n = `${base}${suffix}`;
  if (skillSeq === 4 && synchronization === 1) {
    return [`${n}_4.png`, `${n}.png`];
  }
  return [`${n}.png`];
}

/**
 * 로컬 스킬 일러스트 전체 경로 후보 (`/assets/drive/sinners/...`).
 * `referenceImageUrl`(보통 `beforeImage`)에서 기본 번호·폴더를 파싱하고,
 * 폴더 파싱 실패 시 `characterNameEn` / `identityNameEn` 폴백.
 */
export function getSkillImagePathCandidates(
  referenceImageUrl: string | undefined,
  characterNameEn: string | undefined,
  identityNameEn: string | undefined,
  skillSeq: number,
  synchronization: number
): string[] | null {
  const ref = referenceImageUrl?.trim();
  const base = ref ? extractIdentityBaseCodeFromImageUrl(ref) : null;
  if (!base) return null;

  let sinner: string | undefined;
  let identity: string | undefined;
  if (ref) {
    const parsed = parseSinnerIdentityFoldersFromImageUrl(ref);
    if (parsed) {
      sinner = parsed.sinner;
      identity = parsed.identity;
    }
  }
  if (!sinner?.trim() || !identity?.trim()) {
    sinner = characterNameEn?.trim();
    identity = identityNameEn?.trim();
  }
  if (!sinner || !identity) return null;

  const files = getSkillImageFileNameCandidates(base, skillSeq, synchronization);
  const encS = encodeURIComponent(sinner);
  const encI = encodeURIComponent(identity);
  return files.map((f) => `/assets/drive/sinners/${encS}/${encI}/${f}`);
}
