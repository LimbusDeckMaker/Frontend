export interface IdentityOptions {
  [key: string]: string | number | boolean | string[] | undefined;
  sinner: string[];
  /** 시즌 범위(포함) — 없으면 해당 방향 제한 없음 */
  minSeason?: number;
  maxSeason?: number;
  /** true일 때만 합가능 인격으로 필터 */
  clashable: boolean;
  /** 합가능 유형(counter·guard) — 선택한 것 중 하나라도 가지면 통과(OR), 비면 필터 없음 */
  clashableTypes: string[];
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
  /** identity_info 이미지 — 카드 이미지. afterZoomImage는 일부(12건) null */
  beforeZoomImage?: string | null;
  afterZoomImage?: string | null;
  /** 사용 자원 (목록 API 응답에 포함) */
  resources: string[];
  /** 7대 키워드(화상·출혈·진동·파열·침잠·호흡·충전) 중 해당 인격이 가진 것 — keyword 순서 */
  mainKeyword: string[];
  /** 합가능 여부 (반격 또는 방어) */
  clashable: boolean;
  clashableCounter: boolean;
  clashableGuard: boolean;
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
