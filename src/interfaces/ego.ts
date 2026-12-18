export interface EgoOptions {
  [key: string]: string | number | boolean | string[] | undefined;
  sinner: string[];
  /** 시즌 범위(포함) — 없으면 해당 방향 제한 없음 */
  minSeason?: number;
  maxSeason?: number;
  /** resources 필터가 가리키는 쪽: sin = 에고죄악, cost = 사용자원 */
  resourceBy: "sin" | "cost";
  /** true일 때만 5동기화 보유 에고로 필터 */
  hasSync5: boolean;
  /** true일 때만 합불가 에고로 필터 */
  unclashable: boolean;
  grade: string[];
  keyword: string[];
  etcKeyword: string[];
  resources: string[];
  types: string[];
  minWeight: number;
  maxWeight: number;
}

export interface EgoData {
  id: number;
  name: string;
  /** API는 "ZAYIN" | "TETH" | "HE" | "WAW" | "ALEPH" 문자열을 반환 */
  grade: string;
  character: string;
  zoomImage: string;
  image: string;
  /** 에고죄악 (목록 API 응답에 포함) */
  resources: string[];
  /** 키워드 전체 (카드에는 7대 키워드만 표시) */
  keyword: string[];
  /** 사용자원 */
  costResources: string[];
  /** 5동기화 보유 여부 */
  hasSync5: boolean;
  /** 합불가 에고 여부 */
  unclashable: boolean;
  /** 공격 유형 (목록 API 응답에 포함) */
  types: string[];
}
