import { describe, expect, it } from "vitest";
import {
  DEFAULT_POPULAR_LIMIT,
  DEFAULT_RECENT_LIMIT,
  MAX_RECENT_LIMIT,
  getRevealedReviews,
  parseRecentLimit,
  parseRecentOffset,
  toPopularPost,
  toRecentPost,
  truncateChars,
} from "./recentReviews";

describe("truncateChars", () => {
  it("최대 글자 수 이하면 그대로", () => {
    expect(truncateChars("오트쿠튀르", 5)).toBe("오트쿠튀르");
    expect(truncateChars("", 5)).toBe("");
  });

  it("최대 글자 수를 넘으면 잘라 말줄임표를 붙인다", () => {
    expect(truncateChars("오트쿠튀르::르루주 붉은 신", 5)).toBe("오트쿠튀르…");
  });

  it("이모지 같은 서로게이트 쌍은 한 글자로 센다", () => {
    expect(truncateChars("😀😀😀", 2)).toBe("😀😀…");
  });
});

describe("parseRecentLimit", () => {
  it("값이 없으면 기본값", () => {
    expect(parseRecentLimit(null)).toBe(DEFAULT_RECENT_LIMIT);
    expect(parseRecentLimit("")).toBe(DEFAULT_RECENT_LIMIT);
  });

  it("숫자가 아니거나 1 미만이면 기본값", () => {
    expect(parseRecentLimit("abc")).toBe(DEFAULT_RECENT_LIMIT);
    expect(parseRecentLimit("0")).toBe(DEFAULT_RECENT_LIMIT);
    expect(parseRecentLimit("-3")).toBe(DEFAULT_RECENT_LIMIT);
  });

  it("범위 안의 정수는 그대로, 소수는 내림", () => {
    expect(parseRecentLimit("5")).toBe(5);
    expect(parseRecentLimit("5.9")).toBe(5);
  });

  it("최대값을 넘으면 최대값으로 제한", () => {
    expect(parseRecentLimit("1000")).toBe(MAX_RECENT_LIMIT);
  });

  it("기본값을 지정하면 잘못된 값일 때 그 값을 쓴다", () => {
    expect(parseRecentLimit(null, DEFAULT_POPULAR_LIMIT)).toBe(DEFAULT_POPULAR_LIMIT);
    expect(parseRecentLimit("abc", DEFAULT_POPULAR_LIMIT)).toBe(DEFAULT_POPULAR_LIMIT);
    expect(parseRecentLimit("3", DEFAULT_POPULAR_LIMIT)).toBe(3);
  });
});

describe("toPopularPost", () => {
  it("DB 행을 응답 형태로 변환한다 (pg BIGINT 문자열 → 숫자)", () => {
    expect(
      toPopularPost({
        id: "124",
        target_type: "identity",
        identity_id: "192",
        content: "모든 결과들은 파우스트가 알아요.",
        like_count: "4",
        image: "https://cdn.example/faust.png",
      })
    ).toEqual({
      id: "124",
      targetType: "identity",
      targetId: 192,
      content: "모든 결과들은 파우스트가 알아요.",
      likes: 4,
      image: "https://cdn.example/faust.png",
    });
  });

  it("숫자로 받은 like_count 도 그대로 변환", () => {
    expect(
      toPopularPost({
        id: 1,
        target_type: "ego",
        identity_id: 125,
        content: "검계를 다시 위대하게",
        like_count: 0,
        image: null,
      }).likes
    ).toBe(0);
  });

  it("대상 행이 없어 image 가 null 이거나 빈 문자열이면 null", () => {
    const row = {
      id: 1,
      target_type: "ego" as const,
      identity_id: 125,
      content: "x",
      like_count: 1,
    };
    expect(toPopularPost({ ...row, image: null }).image).toBeNull();
    expect(toPopularPost({ ...row, image: "" }).image).toBeNull();
  });
});

describe("toRecentPost", () => {
  it("DB 행을 응답 형태로 변환한다", () => {
    expect(
      toRecentPost({
        id: "12",
        target_type: "ego",
        identity_id: "205",
        name: "공허",
        image: "https://image.baslimbus.info/Faust/EGO/Hollow/20211_cg.webp",
        created_dt: "2026-03-24T15:30:00.000Z",
      })
    ).toEqual({
      id: "12",
      targetType: "ego",
      targetId: 205,
      name: "공허",
      image: "https://image.baslimbus.info/Faust/EGO/Hollow/20211_cg.webp",
      created_at: "2026-03-24T15:30:00.000Z",
    });
  });

  it("이미지가 없는 행(null·빈 문자열)은 null", () => {
    const row = {
      id: 2,
      target_type: "identity" as const,
      identity_id: 10,
      name: "LCB 수감자",
      created_dt: "2026-01-01T00:00:00.000Z",
    };
    expect(toRecentPost({ ...row, image: null }).image).toBeNull();
    expect(toRecentPost({ ...row, image: "" }).image).toBeNull();
  });

  it("대상 이름이 없는 행(JOIN 실패)은 빈 문자열", () => {
    expect(
      toRecentPost({
        id: 3,
        target_type: "identity",
        identity_id: 999,
        name: null,
        image: null,
        created_dt: "2026-01-01T00:00:00.000Z",
      }).name
    ).toBe("");
  });

  it("pg 가 Date 객체로 준 작성 시각도 ISO 문자열로 변환", () => {
    expect(
      toRecentPost({
        id: 1,
        target_type: "identity",
        identity_id: 3,
        name: "LCB 수감자",
        image: null,
        created_dt: new Date("2026-01-01T00:00:00.000Z"),
      }).created_at
    ).toBe("2026-01-01T00:00:00.000Z");
  });
});

describe("parseRecentOffset", () => {
  it("값이 없거나 잘못되면 0", () => {
    expect(parseRecentOffset(null)).toBe(0);
    expect(parseRecentOffset("")).toBe(0);
    expect(parseRecentOffset("abc")).toBe(0);
    expect(parseRecentOffset("-1")).toBe(0);
  });

  it("0 이상 정수로 내림", () => {
    expect(parseRecentOffset("0")).toBe(0);
    expect(parseRecentOffset("7")).toBe(7);
    expect(parseRecentOffset("7.9")).toBe(7);
  });
});

describe("getRevealedReviews", () => {
  const post = (id: string) => ({
    id,
    targetType: "identity" as const,
    targetId: Number(id),
    name: `r${id}`,
    image: null,
    created_at: "2026-01-01T00:00:00.000Z",
  });
  const ids = (reviews: { id: string }[]) => reviews.map((r) => r.id);

  it("등장 순서(최신순) 그대로 revealedCount 개 — 마지막에 등장한 것이 맨 아래", () => {
    const sequence = [post("9"), post("8"), post("7")];
    expect(ids(getRevealedReviews(sequence, 2, 7))).toEqual(["9", "8"]);
  });

  it("limit 을 넘으면 먼저 등장한 것(위)부터 밀려남", () => {
    const sequence = [post("9"), post("8"), post("7"), post("6")];
    expect(ids(getRevealedReviews(sequence, 4, 3))).toEqual(["8", "7", "6"]);
  });

  it("페이지 사이 중복 id 는 한 번만", () => {
    const sequence = [post("9"), post("8"), post("8"), post("7")];
    expect(ids(getRevealedReviews(sequence, 3, 7))).toEqual(["9", "8", "7"]);
  });

  it("revealedCount 0 이거나 목록이 비면 빈 배열", () => {
    expect(getRevealedReviews([post("1")], 0, 7)).toEqual([]);
    expect(getRevealedReviews([], 5, 7)).toEqual([]);
  });
});
