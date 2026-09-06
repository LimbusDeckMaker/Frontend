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

/** 등급/타입별 주 색상 3단계 (2: 다크 레드, 3: 골드, ego: 오렌지, walpurgis: 그린) — 테두리·서클 공용 */
const CARD_COLORS: Record<string, [string, string, string]> = {
  "1": ["#6F4329", "#4C311A", "#6B4A36"],
  "2": ["#6F2929", "#4C1A1A", "#6B3636"],
  "3": ["#D09011", "#BF6E22", "#BD8B16"],
  ego: ["#E89315", "#CE711A", "#D59A11"],
  walpurgis: ["#63C724", "#18A239", "#17C23A"],
};

/** 결과에 해당하는 색상 키 — ego(오렌지) > walpurgis(그린) > grade별 순 */
const getCardColorKey = (result?: DrawResultItem): string => {
  if (result?.type === "ego") return "ego";
  if (result?.type === "identity" && result.isWalpurgis) return "walpurgis";
  return result?.grade ?? "1";
};

/** 카드 테두리 그라디언트 */
export const getCardGradient = (result?: DrawResultItem): string => {
  const [a, b, c] = CARD_COLORS[getCardColorKey(result)] ?? CARD_COLORS["1"];
  return `linear-gradient(135deg, ${a} 75%, ${b} 90%, ${c} 100%)`;
};

/** 우측 상단 장식 서클 색상 3단계 — 테두리와 동일 색상을 60/80/100% 지점에 배치 */
export const getCardCircleColors = (
  result?: DrawResultItem
): [string, string, string] =>
  CARD_COLORS[getCardColorKey(result)] ?? CARD_COLORS["1"];
