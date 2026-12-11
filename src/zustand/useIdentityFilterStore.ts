import { create } from "zustand";
import type { IdentityOptions } from "@/interfaces/identity";

const DEFAULT_OPTIONS: IdentityOptions = {
  sinner: [],
  clashable: false,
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
  options: IdentityOptions;
  setOptions: (options: IdentityOptions) => void;
  resetOptions: () => void;
}

/** 인격 도감 필터 상태 */
export const useIdentityFilterStore = create<IdentityFilterState>((set) => ({
  options: DEFAULT_OPTIONS,
  setOptions: (options) => set({ options }),
  resetOptions: () => set({ options: DEFAULT_OPTIONS }),
}));
