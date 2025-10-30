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
  beforeImage: string;
  afterImage: string;
  beforeZoomImage?: string;
  afterZoomImage?: string;
  grade: "S" | "A" | "B";
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  keywordType: string[];
  beforeSeason: boolean;
  sinnerName: string;
  character?: string;
  season: number;
}

// API 응답 및 필터링용 전체 타입 (캐시 데이터와 동일)
export interface Identity {
  id: number;
  name: string;
  character: string;
  season: number;
  grade: number;
  affiliation: string;
  beforeImage: string;
  afterImage: string | null;
  keyword: string[];
  resources: string[];
  types: string[];
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
}

// 썸네일 카드용 간단한 타입 (Identity의 서브셋)
export interface IdentityData {
  id: number;
  name: string;
  grade: number;
  character: string;
  beforeImage: string;
  afterImage: string;
  season: number;
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
  affiliation: string;
  keyword: string[];
  resources: string[];
  types: string[];
}
