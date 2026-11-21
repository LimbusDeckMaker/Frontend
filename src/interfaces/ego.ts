export interface EgoOptions {
  [key: string]: string | string[] | number;
  sinner: string[];
  season: string[];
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
  /** 사용 자원 (목록 API 응답에 포함) */
  resources: string[];
  /** 공격 유형 (목록 API 응답에 포함) */
  types: string[];
}
