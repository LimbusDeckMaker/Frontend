import { describe, expect, it } from "vitest";
import { getAddedFilters } from "./filterDiff";
import { setClashable, toggleAttackType } from "./clashableTypes";

const DEFAULTS = {
  sinner: [] as string[],
  types: [] as string[],
  clashableTypes: [] as string[],
  activeConds: [] as string[],
  resourceBy: "cost",
  hasSync5: false,
  unclashable: false,
  minSpeed: 1,
  maxSpeed: 9,
  minWeight: 1,
  maxWeight: 7,
  minSeason: undefined as number | undefined,
  maxSeason: undefined as number | undefined,
};
const diff = (prev: Partial<typeof DEFAULTS>, next: Partial<typeof DEFAULTS>) =>
  getAddedFilters({ ...DEFAULTS, ...prev }, { ...DEFAULTS, ...next }, DEFAULTS);

describe("getAddedFilters", () => {
  it("추가된 배열 값마다 1건", () => {
    expect(diff({ sinner: ["이상"] }, { sinner: ["이상", "료슈", "홍루"] })).toEqual([
      { filter_name: "sinner", filter_value: "료슈" },
      { filter_name: "sinner", filter_value: "홍루" },
    ]);
  });

  it("해제, 초기화, 값이 같은 호출은 보내지 않는다", () => {
    expect(diff({ sinner: ["이상"] }, { sinner: [] })).toEqual([]);
    expect(diff({ sinner: ["이상"], hasSync5: true, minSpeed: 3 }, {})).toEqual([]);
    expect(diff({ sinner: ["이상"] }, { sinner: ["이상"] })).toEqual([]);
  });

  it("단일 선택을 바꾸면 새 값 1건", () => {
    expect(diff({ activeConds: ["보유"] }, { activeConds: ["공명"] })).toEqual([
      { filter_name: "activeConds", filter_value: "공명" },
    ]);
  });

  it("켜고 끄는 필터는 켤 때만 on", () => {
    expect(diff({}, { hasSync5: true })).toEqual([{ filter_name: "hasSync5", filter_value: "on" }]);
    expect(diff({ unclashable: true }, { unclashable: false })).toEqual([]);
  });

  it("resourceBy는 기본값으로 돌아갈 때 보내지 않는다", () => {
    expect(diff({}, { resourceBy: "sin" })).toEqual([{ filter_name: "resourceBy", filter_value: "sin" }]);
    expect(diff({ resourceBy: "sin" }, { resourceBy: "cost" })).toEqual([]);
  });

  it("범위는 min/max를 묶어 3-7 형식 1건", () => {
    expect(diff({}, { minSpeed: 3, maxSpeed: 7 })).toEqual([{ filter_name: "speed", filter_value: "3-7" }]);
    expect(diff({}, { minWeight: 2 })).toEqual([{ filter_name: "weight", filter_value: "2-7" }]);
  });

  it("시즌은 없는 쪽을 경계값(1, 8)으로 채운다", () => {
    expect(diff({}, { minSeason: 3 })).toEqual([{ filter_name: "season", filter_value: "3-8" }]);
    expect(diff({ minSeason: 3 }, { maxSeason: 5, minSeason: 3 })).toEqual([
      { filter_name: "season", filter_value: "3-5" },
    ]);
  });

  it("전체 범위로 돌아가면 보내지 않는다", () => {
    expect(diff({ minSeason: 3 }, {})).toEqual([]);
    expect(diff({ minSpeed: 3 }, { minSpeed: 1, maxSpeed: 9 })).toEqual([]);
  });

  it("합가능 전환은 방어·반격 해제만 하므로 보내지 않고, 다시 고르면 clashableTypes로 보낸다", () => {
    const before = { clashable: false, types: ["방어", "참격"], clashableTypes: [] as string[] };
    // applyAttackFilter가 setOptions에 넘기는 두 키만 비교
    const options = ({ types, clashableTypes }: typeof before) => ({ types, clashableTypes });
    const on = setClashable(before, true);
    expect(diff(options(before), options(on))).toEqual([]);
    const picked = toggleAttackType(on, "방어");
    expect(diff(options(on), options(picked))).toEqual([
      { filter_name: "clashableTypes", filter_value: "guard" },
    ]);
    expect(diff(options(picked), options(setClashable(picked, false)))).toEqual([]);
  });
});

describe("getAddedFilters filter_source", () => {
  const defaults = { keyword: [] as string[], etcKeyword: [] as string[] };

  it.each(["icon", "dropdown"] as const)("키워드는 고른 곳(%s)을 함께 보낸다", (source) => {
    expect(getAddedFilters(defaults, { ...defaults, keyword: ["화상"] }, defaults, source)).toEqual([
      { filter_name: "keyword", filter_value: "화상", filter_source: source },
    ]);
  });

  it("키워드가 아닌 필터에는 붙이지 않는다", () => {
    expect(getAddedFilters(defaults, { ...defaults, etcKeyword: ["공명"] }, defaults, "dropdown")).toEqual([
      { filter_name: "etcKeyword", filter_value: "공명" },
    ]);
  });
});
