import { create } from "zustand";
import { trackAddedFilters } from "@/lib/filterDiff";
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
  setOptions: (options: EgoOptions) => void;
  resetOptions: () => void;
}

/** 에고 도감 필터 상태 */
export const useEgoFilterStore = create<EgoFilterState>((set, get) => ({
  options: DEFAULT_OPTIONS,
  setOptions: (options) => {
    trackAddedFilters(get().options, options, DEFAULT_OPTIONS);
    set({ options });
  },
  resetOptions: () => set({ options: DEFAULT_OPTIONS }),
}));
