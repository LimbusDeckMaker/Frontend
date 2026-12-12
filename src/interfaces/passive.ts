// passive.ts

export interface PassiveOptions {
  [key: string]: string | string[] | number | undefined;
  sinner: string[];
  /** 시즌 범위(포함) — 없으면 해당 방향 제한 없음 */
  minSeason?: number;
  maxSeason?: number;
  grade: string[];
  keyword: string[];
  resources: string[];
  activeConds: string[];
  etcKeyword: string[];
}

export interface PassiveData {
  sinnerName: string;
  identityName: string;
  season: number;
  grade: number;
  keyword: string[];
  /** 카드 이미지 (identity 변경 전 이미지) — null이면 afterProfileImage로 fallback */
  beforeImage?: string | null;
  afterProfileImage: string;
  identitySkillLevelInfos: IdentitySkillLevelInfo[];
}

export interface IdentitySkillLevelInfo {
  level: number;
  identitySkillInfos: IdentitySkillInfo[];
}

export interface IdentitySkillInfo {
  rownum: number;
  skillName: string;
  isMain: boolean;
  resource: string[];
  resQuantity: number[];
  activeCond: string;
  effect: string;
  skillType: string;
}
