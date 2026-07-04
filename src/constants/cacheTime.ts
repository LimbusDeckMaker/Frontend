/** 캐시 시간 상수 (초 단위) — fetch revalidate 옵션용 SSOT */
export const CACHE_TIME = {
  ALL: 86400, // 24시간
  FILTER: 3600, // 1시간
  DETAIL: 86400, // 24시간
} as const;

/** TanStack Query 기본 캐시 상수 (ms 단위) */
export const QUERY_STALE_TIME = 5 * 60 * 1000; // 5분
export const QUERY_GC_TIME = 10 * 60 * 1000; // 10분
