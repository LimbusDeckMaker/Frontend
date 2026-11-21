export interface IdentityOptions {
  [key: string]: string | number | string[];
  sinner: string[];
  season: string[];
  grade: string[];
  affiliation: string[];
  keyword: string[];
  etcKeyword: string[];
  resources: string[];
  types: string[];
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
}

export interface TierData {
  id: number;
  name: string;
  afterImage: string;
  beforeZoomImage?: string;
  grade: "SSS" | "SS" | "S" | "A" | "B" | "C" | "D";
  type: "통상" | "이벤트" | "발푸르기스의 밤" | "상시";
  keywordType: string[];
  beforeSeason: boolean;
  sinnerName: string;
  character?: string;
  season: number;
}

export interface IdentityData {
  id: number;
  name: string;
  grade: number;
  character: string;
  beforeImage: string;
  afterImage: string;
  /** 사용 자원 (목록 API 응답에 포함) */
  resources: string[];
  /** 공격 유형 (목록 API 응답에 포함) */
  types: string[];
}

export interface Identity {
  id: number;
  name: string;
  character: string;
  season: number;
  beforeImage: string;
  afterProfileImage: string;
  afterImage: string;
  speed: number;
  weight: number;
  grade: number | string;
  affiliation: string | string[];
  keyword: string;
  etcKeyword: string[];
  resources: string[];
  types: string[];
}
