import { create } from "zustand";

interface SyncState {
  /** 동기화 단계 인덱스 (0 = III동기화) */
  synchronization: number;
  setSynchronization: (synchronization: number) => void;
}

/** 인격/에고 상세의 동기화 단계 상태 */
export const useSyncStore = create<SyncState>((set) => ({
  synchronization: 0,
  setSynchronization: (synchronization) => set({ synchronization }),
}));
