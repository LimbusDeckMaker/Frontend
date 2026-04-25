/**
 * 에고 박스/모달 일러스트: API의 `_awaken_profile` 대신 동기화(III)는 `_cg`, IV는 `_e_cg`.
 * Query string is preserved.
 */
export function resolveEgoArtImageUrl(
  url: string,
  synchronizationIsIV: boolean
): string {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;

  const qIdx = trimmed.indexOf("?");
  const path = qIdx === -1 ? trimmed : trimmed.slice(0, qIdx);
  const query = qIdx === -1 ? "" : trimmed.slice(qIdx);

  const targetSuffix = synchronizationIsIV ? "_e_cg.webp" : "_cg.webp";

  let newPath = path;

  if (/_awaken_profile\.webp$/i.test(newPath)) {
    newPath = newPath.replace(/_awaken_profile\.webp$/i, targetSuffix);
  } else if (/_e_cg\.webp$/i.test(newPath) && !synchronizationIsIV) {
    newPath = newPath.replace(/_e_cg\.webp$/i, "_cg.webp");
  } else if (/_cg\.webp$/i.test(newPath) && synchronizationIsIV) {
    newPath = newPath.replace(/_cg\.webp$/i, "_e_cg.webp");
  }

  return newPath + query;
}

const EGO_PROFILE_EROSION_SUFFIX = "_erosion_profile.webp";

/**
 * 스킬 카드 우측 배경: `_awaken_profile` / `_erosion_profile` (동일 숫자 코드·폴더).
 * `zoomImage` 등 에고 이미지 URL과 같은 디렉터리·코드를 쓴다.
 */
export function resolveEgoSkillCardProfileBgUrl(
  baseImageUrl: string,
  kind: "awaken" | "erosion"
): string | null {
  const trimmed = baseImageUrl.trim();
  if (!trimmed) return null;

  const qIdx = trimmed.indexOf("?");
  const path = qIdx === -1 ? trimmed : trimmed.slice(0, qIdx);
  const query = qIdx === -1 ? "" : trimmed.slice(qIdx);
  const file = path.split("/").pop() ?? "";
  const base = file.replace(/\.[^.]+$/i, "");
  const us = base.indexOf("_");
  const codePart = us === -1 ? base : base.slice(0, us);
  if (!/^\d+$/.test(codePart)) return null;
  const tail =
    kind === "awaken" ? "_awaken_profile.webp" : EGO_PROFILE_EROSION_SUFFIX;
  const newFile = `${codePart}${tail}`;
  const dir = path.slice(0, path.lastIndexOf("/"));
  if (dir.length === 0) return null;
  return `${dir}/${newFile}${query}`;
}
