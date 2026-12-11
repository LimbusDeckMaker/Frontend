import { describe, expect, it } from "vitest";
import {
  buildSeasonBounds,
  getSeasonRange,
  normalizeRange,
  toggleValue,
} from "./dictionaryFilterRange";

describe("normalizeRange", () => {
  const bounds = { lo: 1, hi: 9 };

  it("범위 안의 값은 그대로", () => {
    expect(normalizeRange("3", "5", bounds)).toEqual([3, 5]);
  });

  it("범위 밖 값은 clamp", () => {
    expect(normalizeRange("0", "99", bounds)).toEqual([1, 9]);
  });

  it("빈 값·숫자 아닌 값은 해당 경계로 복원", () => {
    expect(normalizeRange("", "abc", bounds)).toEqual([1, 9]);
  });

  it("min > max면 서로 교환", () => {
    expect(normalizeRange("7", "2", bounds)).toEqual([2, 7]);
  });
});

describe("getSeasonRange / buildSeasonBounds", () => {
  it("값이 없으면 전체 범위", () => {
    expect(getSeasonRange({})).toEqual([1, 8]);
  });

  it("한쪽만 있으면 나머지는 경계값", () => {
    expect(getSeasonRange({ minSeason: 3 })).toEqual([3, 8]);
    expect(getSeasonRange({ maxSeason: 6 })).toEqual([1, 6]);
  });

  it("전체 범위(1~8)는 필터 없음(파라미터 없음)", () => {
    expect(buildSeasonBounds(1, 8)).toEqual({
      minSeason: undefined,
      maxSeason: undefined,
    });
  });

  it("부분 범위는 min·max 포함 범위", () => {
    expect(buildSeasonBounds(2, 4)).toEqual({ minSeason: 2, maxSeason: 4 });
  });

  it("한쪽이 경계값이면 그쪽 파라미터만 생략", () => {
    expect(buildSeasonBounds(1, 5)).toEqual({
      minSeason: undefined,
      maxSeason: 5,
    });
    expect(buildSeasonBounds(3, 8)).toEqual({
      minSeason: 3,
      maxSeason: undefined,
    });
  });

  it("단일 시즌", () => {
    expect(buildSeasonBounds(5, 5)).toEqual({ minSeason: 5, maxSeason: 5 });
  });
});

describe("toggleValue", () => {
  it("없으면 추가", () => {
    expect(toggleValue(["a"], "b")).toEqual(["a", "b"]);
  });

  it("있으면 제거", () => {
    expect(toggleValue(["a", "b"], "a")).toEqual(["b"]);
  });
});
