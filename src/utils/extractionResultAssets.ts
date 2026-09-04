import type { DrawResultItem } from "@/api/extractionApi";
import { EXTRACTION_ASSET_BASE } from "@/constants/extractionAssets";
import sinners from "@/constants/sinners.json";

/** 추출 결과 타입/등급에 맞는 카드 이미지 경로 */
export const getCardImagePath = (result?: DrawResultItem): string => {
  if (result?.type === "ego")
    return `${EXTRACTION_ASSET_BASE}/card/ego.webp`;
  if (result?.type === "identity") {
    if (result.isWalpurgis)
      return `${EXTRACTION_ASSET_BASE}/card/identity_walpurgis.webp`;
    return `${EXTRACTION_ASSET_BASE}/card/identity_${result.grade}.webp`;
  }
  return `${EXTRACTION_ASSET_BASE}/card/identity_1.webp`;
};

/** 노출할 API 추출 결과 이미지 (미도착 시 카드 이미지로 대체) */
export const getFlipImagePath = (result?: DrawResultItem): string =>
  result?.image ?? getCardImagePath(result);

/** 등급 배지 — identity는 숫자, ego는 ZAYIN/TETH/HE/WAW/ALEPH 문자열 */
export const getGradeBadgePath = (
  result?: DrawResultItem
): string | undefined => {
  if (result?.type === "identity" || result?.type === "ego") {
    return `/assets/common/${result.grade}.webp`;
  }
  return undefined;
};

/** 죄인 로고 이미지 — sinners.json 순번(1-base)에 대응하는 로고 사용 */
export const getSinnerImagePath = (
  result?: DrawResultItem
): string | undefined => {
  if (!result?.sinnerName) return undefined;
  const sinnerIndex = sinners.findIndex((s) => s.name === result.sinnerName);
  return sinnerIndex === -1
    ? undefined
    : `/assets/profile/logo/${sinnerIndex + 1}.webp`;
};

/** 카드 테두리 그라디언트 — 등급별 주 색상 (2: 다크 레드, 3: 골드) */
const CARD_GRADIENTS: Record<string, string> = {
  "1": "linear-gradient(135deg, #6F4329 75%, #4C311A 90%, #6B4A36 100%)",
  "2": "linear-gradient(135deg, #682828 75%, #3D1414 90%, #8B3D3D 100%)",
  "3": "linear-gradient(135deg, #8C6B1F 75%, #4C3410 90%, #D89818 100%)",
};

/** 카드 테두리 그라디언트 결정 — ego는 grade 3(골드)과 동일 색상 */
export const getCardGradient = (result?: DrawResultItem): string => {
  if (result?.type === "ego") return CARD_GRADIENTS["3"];
  return CARD_GRADIENTS[result?.grade ?? "1"] ?? CARD_GRADIENTS["1"];
};
