import { create } from "zustand";
import { getAddedFilters, trackAddedFilters } from "@/lib/filterDiff";
import type { FilterSource } from "@/lib/analytics";
import type { EgoOptions } from "@/interfaces/ego";

const DEFAULT_OPTIONS: EgoOptions = {
  sinner: [],
  grade: [],
  keyword: [],
  etcKeyword: [],
  resources: [],
  resourceBy: "cost",
  hasSync5: false,
  unclashable: false,
  types: [],
  minWeight: 1,
  maxWeight: 7,
};

interface EgoFilterState {
  options: EgoOptions;
  setOptions: (options: EgoOptions, source?: FilterSource) => void;
  resetOptions: () => void;
}

/** 에고 도감 필터 상태 */
export const useEgoFilterStore = create<EgoFilterState>((set, get) => ({
  options: DEFAULT_OPTIONS,
  setOptions: (options, source) => {
    trackAddedFilters(get().options, options, DEFAULT_OPTIONS, source);
    set({ options });
  },
  resetOptions: () => set({ options: DEFAULT_OPTIONS }),
}));

/** 기본값과 다른 필터가 있는가 */
export const hasActiveEgoFilter = ({ options }: Pick<EgoFilterState, "options">): boolean =>
  getAddedFilters(DEFAULT_OPTIONS, options, DEFAULT_OPTIONS).length > 0;
