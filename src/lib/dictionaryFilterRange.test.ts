import { describe, expect, it } from "vitest";
import {
  buildSeasonValues,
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

describe("getSeasonRange / buildSeasonValues", () => {
  it("빈 배열이면 전체 범위", () => {
    expect(getSeasonRange([])).toEqual([1, 8]);
  });

  it("배열의 최소·최대를 범위로", () => {
    expect(getSeasonRange(["3", "4", "5"])).toEqual([3, 5]);
  });

  it("전체 범위(1~8)는 필터 없음(빈 배열)", () => {
    expect(buildSeasonValues(1, 8)).toEqual([]);
  });

  it("부분 범위는 연속 시즌 배열", () => {
    expect(buildSeasonValues(2, 4)).toEqual(["2", "3", "4"]);
  });

  it("단일 시즌", () => {
    expect(buildSeasonValues(5, 5)).toEqual(["5"]);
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
