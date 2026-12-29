import { create } from "zustand";
import { trackEvent } from "@/lib/analytics";
import { getAddedFilters, trackAddedFilters } from "@/lib/filterDiff";
import type { FilterSource } from "@/lib/analytics";
import type { IdentityOptions } from "@/interfaces/identity";

const DEFAULT_OPTIONS: IdentityOptions = {
  sinner: [],
  clashableTypes: [],
  grade: [],
  affiliation: [],
  keyword: [],
  etcKeyword: [],
  resources: [],
  types: [],
  minSpeed: 1,
  maxSpeed: 9,
  minWeight: 1,
  maxWeight: 9,
};

interface IdentityFilterState {
  /** API 쿼리로 전송되는 필터 */
  options: IdentityOptions;
  setOptions: (options: IdentityOptions, source?: FilterSource) => void;
  /** 합가능 체크 — 방어·반격 아이콘 이미지만 바꾸고 쿼리에는 반영되지 않는다 */
  isClashable: boolean;
  setIsClashable: (isClashable: boolean) => void;
  /** 3동기화 일러스트 토글 — 카드 이미지 표시 전환만 하고 쿼리에는 반영되지 않는다 */
  isSync3Illust: boolean;
  setIsSync3Illust: (isSync3Illust: boolean) => void;
  resetOptions: () => void;
}

/** 인격 도감 필터 상태 */
export const useIdentityFilterStore = create<IdentityFilterState>((set, get) => ({
  options: DEFAULT_OPTIONS,
  setOptions: (options, source) => {
    trackAddedFilters(get().options, options, DEFAULT_OPTIONS, source);
    set({ options });
  },
  isClashable: false,
  setIsClashable: (isClashable) => {
    if (isClashable && !get().isClashable) {
      trackEvent("filter_apply", { filter_name: "isClashable", filter_value: "on" });
    }
    set({ isClashable });
  },
  isSync3Illust: false,
  setIsSync3Illust: (isSync3Illust) => set({ isSync3Illust }),
  // 3동기화 일러스트는 필터가 아니라 표시 설정이라 초기화하지 않는다
  resetOptions: () => set({ options: DEFAULT_OPTIONS, isClashable: false }),
}));

/** 기본값과 다른 필터가 있는가. 합가능도 필터로 본다 */
export const hasActiveIdentityFilter = ({
  options,
  isClashable,
}: Pick<IdentityFilterState, "options" | "isClashable">): boolean =>
  isClashable || getAddedFilters(DEFAULT_OPTIONS, options, DEFAULT_OPTIONS).length > 0;
