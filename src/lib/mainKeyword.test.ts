import { describe, expect, it } from "vitest";
import keywordData from "@/constants/keyword.json";
import { MAIN_KEYWORDS, pickMainKeywords } from "./mainKeyword";

describe("MAIN_KEYWORDS", () => {
  it("필터 아이콘으로 고른 값이 드롭다운에 선택 표시되도록 모두 목록에 있다", () => {
    const names = new Set(keywordData.map((item) => item.name));

    expect(MAIN_KEYWORDS.filter((name) => !names.has(name))).toEqual([]);
  });
});

describe("pickMainKeywords", () => {
  it("7대 키워드만 남기고 keyword 순서를 유지한다", () => {
    expect(pickMainKeywords(["호흡", "광전", "화상", "충전"])).toEqual([
      "호흡",
      "화상",
      "충전",
    ]);
  });

  it("중복은 한 번만", () => {
    expect(pickMainKeywords(["화상", "화상", "출혈"])).toEqual(["화상", "출혈"]);
  });

  it("7대 키워드가 없거나 입력이 비면 빈 배열", () => {
    expect(pickMainKeywords(["광전"])).toEqual([]);
    expect(pickMainKeywords([])).toEqual([]);
  });

  it("null·undefined 입력은 빈 배열", () => {
    expect(pickMainKeywords(undefined)).toEqual([]);
    expect(pickMainKeywords(null)).toEqual([]);
  });
});
