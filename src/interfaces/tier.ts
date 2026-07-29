/** GET /dictionary/tier/new/identity/reroll 응답 아이템 */
export interface RerollTierItem {
  id: number;
  name: string;
  character: string;
  beforeZoomImage: string;
  afterZoomImage?: string;
  grade: "SSS" | "SS" | "S" | "A" | "B" | "C" | "D";
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  keywordType?: string[];
  beforeSeason: boolean;
  season: number;
}

/** GET /dictionary/tier/new/identity/keyword 응답 아이템 */
export interface KeywordTierItem {
  id: number;
  name: string;
  nameEn: string;
  character: string;
  characterEn: string;
  beforeZoomImage: string;
  afterZoomImage?: string;
  keyword: string[];
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  beforeSeason: boolean;
  season: number;
}
