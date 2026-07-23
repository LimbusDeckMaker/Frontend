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

/** 파일명 후보 배열을 앞선 우선으로 합치되, 중복 파일명은 한 번만 둔다. */
function mergeUniqueFileNames(...lists: string[][]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of lists) {
    for (const f of list) {
      if (!seen.has(f)) {
        seen.add(f);
        out.push(f);
      }
    }
  }
  return out;
}

/**
 * `10313` + 이미지용 스킬 번호(01·02·03·04 등) → 파일명 후보 (앞에서부터 시도).
 * 공통: `…NN_N.png` / `…NN.png` / `…NN 2.png` / `…NN 3.png` / `…NN 4.png` (띄어쓰기 변형)
 * - **3동기화** (`synchronization===0`): `_N` → 기본 → ` 2` → ` 3` → ` 4` 순
 * - **4동기화** (`synchronization===1`): ` 2` → ` 3` → ` 4` → `_N` → 기본 순 (두 번째 일러 우선)
 * - **스킬 1~3이 데이터상 2장 이상** (`duplicateCount≥2`, skill 1~3): 첫 카드는 **`…NN.png`를 `…NN_N`보다 먼저**(둘 다 있을 때 기본 일러), 둘째는 `…NN 2`·` 3`·` 4`·`_N` 순, 셋째는 `…NN 3`·` 4` 우선, 넷째 이상은 `…NN 4` 우선; 그다음 기존 동기화 순서를 이어 붙인다.
 * - **같은 skillSeq 카드 2장 이상** (그 외): 아래 일반 중복 규칙
 * - **수비(04)가 데이터상 2개**일 때 파일 의미를 구분:
 *   - `…04_4.png` — **동기화**에 따른 일러 차이
 *   - `…04 2.png` / `…04 3.png` — **스킬 개수·슬롯**에 따른 띄어쓰기 변형
 *   - `…04_4 2.png` — 위 **두 규칙이 동시에** 적용된 경우(Heathcliff Full-Stop Office Fixer 등)
 *   둘째 수비 카드(`duplicateRank≥1`)에서는 **데이터 개수(둘째 슬롯) ` 2`**를 **동기화 `_4`보다 먼저** 시도한다. (`_4`가 먼저면 3동기화에서 `04 2`가 절대 선택되지 않음)
 */
function getSkillImageFileNameCandidates(
  base: string,
  imageSkillSeq: number,
  synchronization: number,
  duplicateRank?: number,
  duplicateCount?: number
): string[] {
  const suffix = String(imageSkillSeq).padStart(2, "0");
  const n = `${base}${suffix}`;
  const underscored = `${n}_${imageSkillSeq}.png`;
  const plain = `${n}.png`;
  const spaceBefore2 = `${n} 2.png`;
  const spaceBefore3 = `${n} 3.png`;
  const spaceBefore4 = `${n} 4.png`;
  const underscoredSpace2 = `${n}_${imageSkillSeq} 2.png`;

  const isDefenseDuplicate =
    imageSkillSeq === 4 &&
    (duplicateCount ?? 0) >= 2 &&
    duplicateRank !== undefined;

  if (isDefenseDuplicate) {
    /** 동기화 차이 — 예 `1071104_4.png` */
    const syncDifferential = underscored;
    /** 데이터 슬롯 차이 — 예 `1071104 2.png`, `1061304 3.png` */
    const duplicateCountDifferential = spaceBefore2;
    const duplicateCountDifferential3 = spaceBefore3;
    /** 동기화·개수 차이가 동시에 반영 — 예 `1071104_4 2.png` */
    const syncAndCountDifferential = underscoredSpace2;

    if (duplicateRank === 0) {
      return [
        plain,
        syncDifferential,
        duplicateCountDifferential,
        duplicateCountDifferential3,
        syncAndCountDifferential,
      ];
    }

    // 둘째 수비: ` 2`·` 3` → … ; 세 번째 이상은 ` 3` 우선
    if (duplicateRank === 1) {
      return [
        duplicateCountDifferential,
        duplicateCountDifferential3,
        syncDifferential,
        plain,
        syncAndCountDifferential,
      ];
    }
    return [
      duplicateCountDifferential3,
      duplicateCountDifferential,
      syncDifferential,
      plain,
      syncAndCountDifferential,
    ];
  }

  if ((duplicateCount ?? 0) >= 2 && duplicateRank !== undefined) {
    const syncOrderDefault =
      synchronization === 1
        ? [spaceBefore2, spaceBefore3, spaceBefore4, underscored, plain]
        : [underscored, plain, spaceBefore2, spaceBefore3, spaceBefore4];

    if (imageSkillSeq >= 1 && imageSkillSeq <= 3) {
      if (duplicateRank === 0) {
        return mergeUniqueFileNames(
          [plain, underscored, spaceBefore2, spaceBefore3, spaceBefore4],
          syncOrderDefault
        );
      }
      if (duplicateRank === 1) {
        return mergeUniqueFileNames(
          [spaceBefore2, spaceBefore3, spaceBefore4, underscored, plain],
          [underscored, plain, spaceBefore2, spaceBefore3, spaceBefore4],
          syncOrderDefault
        );
      }
      if (duplicateRank === 2) {
        return mergeUniqueFileNames(
          [spaceBefore3, spaceBefore4, spaceBefore2, underscored, plain],
          [underscored, plain, spaceBefore2, spaceBefore3, spaceBefore4],
          syncOrderDefault
        );
      }
      if (duplicateRank >= 3) {
        return mergeUniqueFileNames(
          [spaceBefore4, spaceBefore3, spaceBefore2, underscored, plain],
          [underscored, plain, spaceBefore2, spaceBefore3, spaceBefore4],
          syncOrderDefault
        );
      }
    }

    if (duplicateRank === 0) {
      return [plain, underscored, spaceBefore2, spaceBefore3];
    }
    if (duplicateRank >= 1) {
      return [underscored, plain, spaceBefore2, spaceBefore3];
    }
  }

  if (synchronization === 1) {
    return [spaceBefore2, spaceBefore3, underscored, plain];
  }
  return [underscored, plain, spaceBefore2, spaceBefore3];
}

/**
 * 로컬 스킬 일러스트 전체 경로 후보 (`/assets/drive/sinners/...`).
 * `beforeImage` URL에서 기본 번호(파일명)만 쓰고, 폴더명은 `characterNameEn` / `identityNameEn`이 있으면 **API 값 우선**,
 * 없을 때만 URL 경로 세그먼트 사용. 둘 다 `normalizeDriveFolderNameForLocal` 통과.
 */
export function getSkillImagePathCandidates(
  referenceImageUrl: string | null | undefined,
  characterNameEn: string | undefined,
  identityNameEn: string | undefined,
  imageSkillSeq: number,
  synchronization: number,
  duplicateRank?: number,
  duplicateCount?: number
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

  const files = getSkillImageFileNameCandidates(
    base,
    imageSkillSeq,
    synchronization,
    duplicateRank,
    duplicateCount
  );
  const encS = encodeURIComponent(sinner);
  const encI = encodeURIComponent(identity);
  return files.map(
    (f) => `/assets/drive/sinners/${encS}/${encI}/${encodeURIComponent(f)}`
  );
}
