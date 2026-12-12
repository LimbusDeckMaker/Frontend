import { describe, expect, it } from "vitest";
import { pickMainKeywords } from "./mainKeyword";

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
