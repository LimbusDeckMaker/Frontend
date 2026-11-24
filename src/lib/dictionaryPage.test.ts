import { describe, expect, it } from "vitest";
import { getNextDictionaryPage, toDictionaryList } from "./dictionaryPage";

describe("getNextDictionaryPage", () => {
  it("백엔드 last=false면 다음 페이지 번호", () => {
    expect(getNextDictionaryPage({ list: [1], last: false }, 1, 15)).toBe(1);
  });

  it("백엔드 last=true면 끝 — 꽉 찬 페이지여도", () => {
    const full = Array.from({ length: 15 }, (_, i) => i);
    expect(getNextDictionaryPage({ list: full, last: true }, 3, 15)).toBeUndefined();
  });

  it("짧은 페이지라도 last=false면 계속 — 서버 필터로 덜 찬 중간 페이지", () => {
    expect(getNextDictionaryPage({ list: [1, 2], last: false }, 2, 15)).toBe(2);
  });

  it("last가 없는 배열 응답은 길이로 판단", () => {
    expect(getNextDictionaryPage([1, 2, 3], 1, 3)).toBe(1);
    expect(getNextDictionaryPage([1, 2], 1, 3)).toBeUndefined();
    expect(getNextDictionaryPage([], 1, 3)).toBeUndefined();
  });

  it("last가 없는 객체 응답도 길이로 판단", () => {
    expect(getNextDictionaryPage({ list: [1, 2, 3] }, 1, 3)).toBe(1);
    expect(getNextDictionaryPage({}, 1, 3)).toBeUndefined();
  });
});

describe("toDictionaryList", () => {
  it("배열·{list}·빈 응답을 모두 배열로", () => {
    expect(toDictionaryList([1, 2])).toEqual([1, 2]);
    expect(toDictionaryList({ list: [3] })).toEqual([3]);
    expect(toDictionaryList({})).toEqual([]);
  });
});
