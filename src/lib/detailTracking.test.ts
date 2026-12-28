import { describe, expect, it } from "vitest";
import { DETAIL_TAB_NAMES, getListState, getSyncLevel } from "./detailTracking";

describe("getListState", () => {
  it("검색과 필터 조합으로 상태를 정한다", () => {
    expect(getListState("", false)).toBe("none");
    expect(getListState("료슈", false)).toBe("search");
    expect(getListState("", true)).toBe("filter");
    expect(getListState("료슈", true)).toBe("search_filter");
  });

  it("공백만 입력한 것은 검색이 아니다", () => {
    expect(getListState("   ", false)).toBe("none");
  });
});

describe("getSyncLevel", () => {
  it("동기화 index를 단계 문자열로 바꾼다", () => {
    expect([0, 1, 2].map(getSyncLevel)).toEqual(["3", "4", "5"]);
  });
});

describe("DETAIL_TAB_NAMES", () => {
  it("화면의 탭 이름을 tab_name 값으로 바꾼다", () => {
    expect(DETAIL_TAB_NAMES).toEqual({
      스킬: "skill",
      패시브: "passive",
      키워드: "keyword",
      "유저 평가": "review",
    });
  });
});
