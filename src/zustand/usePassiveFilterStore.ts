import { create } from "zustand";
import { trackAddedFilters } from "@/lib/filterDiff";
import type { PassiveOptions } from "@/interfaces/passive";

const DEFAULT_OPTIONS: PassiveOptions = {
  sinner: [],
  grade: [],
  keyword: [],
  resources: [],
  activeConds: [],
  etcKeyword: [],
};

interface PassiveFilterState {
  options: PassiveOptions;
  setOptions: (options: PassiveOptions) => void;
  resetOptions: () => void;
}

/** 패시브 도감 필터 상태 */
export const usePassiveFilterStore = create<PassiveFilterState>((set, get) => ({
  options: DEFAULT_OPTIONS,
  setOptions: (options) => {
    trackAddedFilters(get().options, options, DEFAULT_OPTIONS);
    set({ options });
  },
  resetOptions: () => set({ options: DEFAULT_OPTIONS }),
}));
