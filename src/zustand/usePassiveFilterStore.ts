import { create } from "zustand";
import type { PassiveOptions } from "@/interfaces/passive";

const DEFAULT_OPTIONS: PassiveOptions = {
  sinner: [],
  season: [],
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
export const usePassiveFilterStore = create<PassiveFilterState>((set) => ({
  options: DEFAULT_OPTIONS,
  setOptions: (options) => set({ options }),
  resetOptions: () => set({ options: DEFAULT_OPTIONS }),
}));
