export interface EgoOptions {
  [key: string]: string | string[] | number;
  sinner: string[];
  season: string[];
  grade: string[];
  keyword: string[];
  etcKeyword: string[];
  resources: string[];
  types: string[];
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
}

// API 응답 및 필터링용 전체 타입 (캐시 데이터와 동일)
export interface Ego {
  id: number;
  name: string;
  character: string;
  season: number;
  grade: number;
  image: string;
  zoomImage: string;
  keyword: string[];
  resources: string[];
  types: string[];
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
}

// 썸네일 카드용 간단한 타입 (Ego의 서브셋)
export interface EgoData {
  id: number;
  name: string;
  grade: number;
  character: string;
  zoomImage: string;
  image: string;
  season: number;
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
  keyword: string[];
  resources: string[];
  types: string[];
}
