import { afterEach, describe, expect, it } from "vitest";
import { hasActiveEgoFilter, useEgoFilterStore } from "./useEgoFilterStore";
import { hasActiveIdentityFilter, useIdentityFilterStore } from "./useIdentityFilterStore";

const identity = () => useIdentityFilterStore.getState();
const ego = () => useEgoFilterStore.getState();

afterEach(() => {
  identity().resetOptions();
  identity().setIsSync3Illust(false);
  ego().resetOptions();
});

describe("hasActiveIdentityFilter", () => {
  it("기본값이면 false, 3동기화 일러스트는 필터가 아니다", () => {
    identity().setIsSync3Illust(true);
    expect(hasActiveIdentityFilter(identity())).toBe(false);
  });

  it("값을 켜면 true", () => {
    identity().setOptions({ ...identity().options, grade: ["1"] });
    expect(hasActiveIdentityFilter(identity())).toBe(true);
  });

  it("범위를 좁히면 true", () => {
    identity().setOptions({ ...identity().options, minSpeed: 3 });
    expect(hasActiveIdentityFilter(identity())).toBe(true);
  });

  it("합가능을 체크하면 true", () => {
    identity().setIsClashable(true);
    expect(hasActiveIdentityFilter(identity())).toBe(true);
  });

  it("시즌을 전체 범위로 돌려놓으면 false", () => {
    identity().setOptions({ ...identity().options, minSeason: 1, maxSeason: 8 });
    expect(hasActiveIdentityFilter(identity())).toBe(false);
  });
});

describe("hasActiveEgoFilter", () => {
  it("기본값이면 false, 스위치를 켜면 true", () => {
    expect(hasActiveEgoFilter(ego())).toBe(false);
    ego().setOptions({ ...ego().options, hasSync5: true });
    expect(hasActiveEgoFilter(ego())).toBe(true);
  });
});
