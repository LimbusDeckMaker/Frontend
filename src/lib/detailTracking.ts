/** 도감 상세 페이지와 상세로 가는 카드의 GA 파라미터 값 */

import type { ListState, SyncLevel, TabName } from "./analytics";
import { normalizeSearchTerm } from "./searchTracking";

export const DETAIL_TAB_NAMES: Record<string, TabName> = {
  스킬: "skill",
  패시브: "passive",
  키워드: "keyword",
  "유저 평가": "review",
};

/** 카드를 누른 순간의 목록 상태 */
export const getListState = (searchTerm: string, hasFilter: boolean): ListState => {
  if (normalizeSearchTerm(searchTerm)) return hasFilter ? "search_filter" : "search";
  return hasFilter ? "filter" : "none";
};

/** 동기화 index(0~2) → III·IV·V 단계 */
export const getSyncLevel = (index: number): SyncLevel => String(index + 3) as SyncLevel; // index는 0~2
