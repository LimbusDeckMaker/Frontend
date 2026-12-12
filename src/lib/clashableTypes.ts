import { toggleValue } from "./dictionaryFilterRange";

/** 합가능 필터에서 아이콘이 바뀌는 공격 유형 → 백엔드 clashableTypes 값 */
const CLASHABLE_TYPE_BY_ATTACK_TYPE: Record<string, string> = {
  방어: "guard",
  반격: "counter",
};

const ATTACK_TYPE_BY_CLASHABLE_TYPE = Object.fromEntries(
  Object.entries(CLASHABLE_TYPE_BY_ATTACK_TYPE).map(([type, value]) => [
    value,
    type,
  ])
);

export const CLASHABLE_ICON_TYPES = Object.keys(CLASHABLE_TYPE_BY_ATTACK_TYPE);

export interface ClashableFilterState {
  clashable: boolean;
  types: string[];
  clashableTypes: string[];
}

/**
 * 합가능 체크 전환 — 방어·반격 아이콘 이미지만 바뀌고 그것만으로는 필터가 걸리지 않는다.
 * 아이콘 의미가 바뀌므로 전환 시 방어·반격 선택과 clashableTypes를 모두 해제하고, 다시 클릭해서 적용한다.
 */
export const setClashable = <T extends ClashableFilterState>(
  state: T,
  clashable: boolean
): T =>
  state.clashable === clashable
    ? state
    : {
        ...state,
        clashable,
        types: state.types.filter((type) => !(type in CLASHABLE_TYPE_BY_ATTACK_TYPE)),
        clashableTypes: [],
      };

/** 공격 유형 아이콘 토글 — 합가능 상태의 방어·반격은 clashableTypes, 그 외는 types */
export const toggleAttackType = <T extends ClashableFilterState>(
  state: T,
  name: string
): T =>
  state.clashable && name in CLASHABLE_TYPE_BY_ATTACK_TYPE
    ? {
        ...state,
        clashableTypes: toggleValue(
          state.clashableTypes,
          CLASHABLE_TYPE_BY_ATTACK_TYPE[name]
        ),
      }
    : { ...state, types: toggleValue(state.types, name) };

/** 아이콘 그룹에 표시할 선택 목록 (합가능 상태의 clashableTypes는 방어·반격 아이콘으로 환산) */
export const getSelectedAttackTypes = (state: ClashableFilterState): string[] =>
  state.clashable
    ? [
        ...state.types,
        ...state.clashableTypes
          .map((value) => ATTACK_TYPE_BY_CLASHABLE_TYPE[value])
          .filter((type): type is string => Boolean(type)),
      ]
    : state.types;
