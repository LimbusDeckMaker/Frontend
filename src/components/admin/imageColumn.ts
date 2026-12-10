import type { UploadKind } from "./adminApi";

/** 파일명 → 들어갈 컬럼. 표시용이며 최종 판정은 백엔드. 규칙에 안 맞으면 null. */
export const getImageColumn = (
  kind: UploadKind,
  fileName: string,
): string | null => {
  const name = fileName.toLowerCase();

  if (kind === "identity") {
    if (name.includes("gacksung")) {
      if (name.includes("info")) return "after_zoom_image";
      if (name.includes("profile")) return "after_profile_image";
      return "after_image";
    }
    if (name.includes("normal")) {
      return name.includes("info") ? "before_zoom_image" : "before_image";
    }
    return null;
  }

  // ego: "cg"를 포함하므로 _e_cg.webp 판정이 먼저
  if (name.endsWith("_e_cg.webp")) return "cor_image";
  if (name.includes("profile")) return "zoom_image";
  if (name.includes("cg")) return "image";
  return null;
};

/** 같은 컬럼으로 가는 파일이 둘 이상인 컬럼 → 파일명 목록 */
export const findColumnConflicts = (
  kind: UploadKind,
  fileNames: string[],
): Record<string, string[]> => {
  const byColumn: Record<string, string[]> = {};
  for (const fileName of fileNames) {
    const column = getImageColumn(kind, fileName);
    if (column) (byColumn[column] ??= []).push(fileName);
  }
  return Object.fromEntries(
    Object.entries(byColumn).filter(([, files]) => files.length > 1),
  );
};
