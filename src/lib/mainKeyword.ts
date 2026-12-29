/** 카드에 아이콘으로 보여주고, 필터에서 아이콘으로 고르는 7대 키워드 */
export const MAIN_KEYWORDS = ["화상", "출혈", "진동", "파열", "침잠", "호흡", "충전"];

/** keyword 배열에서 7대 키워드만 골라낸다 (keyword 순서 유지, 중복 제거) */
export const pickMainKeywords = (keywords?: string[] | null): string[] =>
  [...new Set(keywords ?? [])].filter((keyword) =>
    MAIN_KEYWORDS.includes(keyword)
  );
