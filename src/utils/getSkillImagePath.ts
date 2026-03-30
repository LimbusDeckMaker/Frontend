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

/**
 * API `nameEn` 등과 로컬 `public/assets/drive/sinners/...` 폴더명을 맞춤.
 * - NFKC 호환 문자 정리
 * - 유니코드 공백 → 일반 공백
 * - `::` / `：：` 등 콜론 2개 이상(ASCII `:` 또는 전각 `：`·사이 공백 허용) → 공백
 * - `[]` / `［］` → `【】`, `()` → `（）`
 */
export function normalizeDriveFolderNameForLocal(name: string): string {
  let s = name.normalize("NFKC");
  s = s.replace(/[\s\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+/g, " ");
  // 두 글자 이상의 콜론 구간(::, ：：, : ： 혼합 등) — E.G.O 단일 마침표는 유지
  s = s.replace(/(?:\s*[\u003A\uFF1A]\s*){2,}/g, " ");
  s = s.replace(/\[/g, "【").replace(/\]/g, "】");
  s = s.replace(/\uFF3B/g, "【").replace(/\uFF3D/g, "】");
  s = s.replace(/\(/g, "（").replace(/\)/g, "）");
  s = s.replace(/\uFF08/g, "（").replace(/\uFF09/g, "）");
  return s.replace(/\s+/g, " ").trim();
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
 * `10313` + 이미지용 스킬 번호(01·02·03·04 또는 두 번째 3스킬이면 05 등) → 파일명 후보 (앞에서부터 시도).
 * - 스킬 1~3·5(중복 3스킬): `…NN_N.png` → `…NN.png` → `…NN 2.png`(공백+2, 드라이브 별명)
 * - 수비(04): **동기화**에 따라 `…04_4.png` / `…04.png` 만 (위 ` 2` 패턴은 제외)
 */
function getSkillImageFileNameCandidates(
  base: string,
  imageSkillSeq: number,
  synchronization: number
): string[] {
  const suffix = String(imageSkillSeq).padStart(2, "0");
  const n = `${base}${suffix}`;
  const underscored = `${n}_${imageSkillSeq}.png`;
  const plain = `${n}.png`;
  const spaceBefore2 = `${n} 2.png`;

  if (imageSkillSeq === 4) {
    if (synchronization === 1) {
      return [underscored, plain];
    }
    return [plain, underscored];
  }

  return [underscored, plain, spaceBefore2];
}

/**
 * 로컬 스킬 일러스트 전체 경로 후보 (`/assets/drive/sinners/...`).
 * `beforeImage` URL에서 기본 번호(파일명)만 쓰고, 폴더명은 `characterNameEn` / `identityNameEn`이 있으면 **API 값 우선**,
 * 없을 때만 URL 경로 세그먼트 사용. 둘 다 `normalizeDriveFolderNameForLocal` 통과.
 */
export function getSkillImagePathCandidates(
  referenceImageUrl: string | undefined,
  characterNameEn: string | undefined,
  identityNameEn: string | undefined,
  imageSkillSeq: number,
  synchronization: number
): string[] | null {
  const ref = referenceImageUrl?.trim();
  const base = ref ? extractIdentityBaseCodeFromImageUrl(ref) : null;
  if (!base) return null;

  const parsed = ref ? parseSinnerIdentityFoldersFromImageUrl(ref) : null;
  /** API 영문명이 있으면 URL 경로 세그먼트보다 우선 — 로컬 폴더명과 동일 규칙으로 맞춤 */
  const sinnerRaw = characterNameEn?.trim() || parsed?.sinner;
  const identityRaw = identityNameEn?.trim() || parsed?.identity;
  if (!sinnerRaw?.trim() || !identityRaw?.trim()) return null;

  const sinner = normalizeDriveFolderNameForLocal(sinnerRaw);
  const identity = normalizeDriveFolderNameForLocal(identityRaw);
  if (!sinner || !identity) return null;

  const files = getSkillImageFileNameCandidates(base, imageSkillSeq, synchronization);
  const encS = encodeURIComponent(sinner);
  const encI = encodeURIComponent(identity);
  return files.map(
    (f) => `/assets/drive/sinners/${encS}/${encI}/${encodeURIComponent(f)}`
  );
}
