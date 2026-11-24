"use client";

import type { StoreApi, UseBoundStore } from "zustand";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";

export type FilterPageType = "Identity" | "Ego" | "Passive";

type FilterOptions = Record<string, unknown>;
type FilterStore = UseBoundStore<
  StoreApi<{ options: FilterOptions; setOptions: (options: FilterOptions) => void }>
>;

// 세 store의 옵션 타입이 달라 공용 필터 버튼에서 키 문자열로 접근하기 위해 넓은 타입으로 본다
const STORE_BY_PAGE = {
  Identity: useIdentityFilterStore,
  Ego: useEgoFilterStore,
  Passive: usePassiveFilterStore,
} as unknown as Record<FilterPageType, FilterStore>;

/**
 * 페이지별 필터 store — 버튼·슬라이더가 로컬 state 없이 store를 그대로 읽고 쓴다.
 * patchOptions는 호출 시점의 최신 옵션에 병합하므로 여러 필터 인스턴스가 서로를 덮지 않는다.
 */
export const useFilterStore = (pageType: FilterPageType) => {
  const store = STORE_BY_PAGE[pageType];
  const options = store((state) => state.options);
  const patchOptions = (patch: FilterOptions) => {
    const { options: latest, setOptions } = store.getState();
    setOptions({ ...latest, ...patch });
  };
  return { options, patchOptions };
};

/** store 값이 배열이 아니면(초기값 "" 등) 빈 선택으로 본다 */
export const asSelection = (value: unknown): string[] =>
  Array.isArray(value) ? value : [];
