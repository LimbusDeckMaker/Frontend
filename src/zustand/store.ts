import { create } from "zustand";

interface IdentityOptions {
  [key: string]: string[] | number;
  sinner: string[];
  season: string[];
  grade: string[];
  affiliation: string[];
  keyword: string[];
  etcKeyword: string[];
  resources: string[];
  types: string[];
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
}

interface EgoOptions {
  [key: string]: string[] | number;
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

interface PasiveOptions {
  [key: string]: string | string[] | number;
  sinner: string[];
  season: string[];
  grade: string[];
  keyword: string[];
  resources: string[];
  activeConds: string;
  etcKeyword: string[];
}

interface Synchronization {
  synchronization: number;
}

interface IdentityState {
  isLoading: boolean;
  isError: boolean;
  error: string | null;
}

interface GameStatusState {
  hp: number;
  hpMax: number;
  mind: number;
  mindMax: number;
}

interface ClashState {
  isClashing: boolean;
  triggerClash: boolean;
}

interface StoreState {
  optionsState: IdentityOptions;
  egoOptionsState: EgoOptions;
  passiveOptionsState: PasiveOptions;
  synchronizationState: Synchronization;
  identityState: IdentityState;
  gameStatusState: GameStatusState;
  clashState: ClashState;
  setOptionsState: (options: IdentityOptions) => void;
  setEgoOptionsState: (options: EgoOptions) => void;
  setPassiveOptionState: (options: PasiveOptions) => void;
  setSynchronizationState: (sync: Synchronization) => void;
  setIdentityState: (state: IdentityState) => void;
  setHp: (hp: number) => void;
  setMind: (mind: number) => void;
  setClashState: (state: Partial<ClashState>) => void;
}

const useStore = create<StoreState>((set) => ({
  optionsState: {
    sinner: [],
    season: [],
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
  },
  egoOptionsState: {
    sinner: [],
    season: [],
    grade: [],
    keyword: [],
    etcKeyword: [],
    resources: [],
    types: [],
    minWeight: 1,
    maxWeight: 7,
  },
  passiveOptionsState: {
    sinner: [],
    season: [],
    grade: [],
    keyword: [],
    resources: [],
    activeConds: "",
    etcKeyword: [],
  },
  synchronizationState: {
    synchronization: 0,
  },
  identityState: {
    isLoading: false,
    isError: false,
    error: null,
  },
  gameStatusState: {
    hp: 100,
    hpMax: 100,
    mind: 45,
    mindMax: 45,
  },
  clashState: {
    isClashing: false,
    triggerClash: false,
  },
  setOptionsState: (options) => set({ optionsState: options }),
  setEgoOptionsState: (options) => set({ egoOptionsState: options }),
  setPassiveOptionState: (options) => set({ passiveOptionsState: options }),
  setSynchronizationState: (sync) => set({ synchronizationState: sync }),
  setIdentityState: (state) => set({ identityState: state }),
  setHp: (hp) =>
    set((state) => ({
      gameStatusState: { ...state.gameStatusState, hp },
    })),
  setMind: (mind) =>
    set((state) => ({
      gameStatusState: { ...state.gameStatusState, mind },
    })),
  setClashState: (clashState) =>
    set((state) => ({ clashState: { ...state.clashState, ...clashState } })),
}));

export default useStore;
